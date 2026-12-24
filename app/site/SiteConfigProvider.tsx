"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import ApiErrorFallback from "../components/ApiErrorFallback";
import {
  apiProductToFrontend,
  contentApi,
  productsApi,
  sectionsToConfigPatch,
} from "../lib/api";
import {
  createEmptySiteConfig,
  mergeSiteConfig,
  type SiteConfig,
} from "./siteConfig";

type SiteConfigContextValue = {
  config: SiteConfig;
  /** Replace entire config (e.g. import JSON) */
  setFullConfig: (next: SiteConfig) => void;
  /** Shallow merge top-level keys; nested objects are merged one level */
  patchConfig: (partial: Partial<SiteConfig>) => void;
  resetToDefaults: () => void;
  exportJson: () => string;
  importJson: (json: string) => { ok: true } | { ok: false; error: string };
  /** Refetch published content + live products strictly from backend API */
  reloadFromApi: () => Promise<void>;
  apiLoaded: boolean;
  apiError: string | null;
  publishedAt: string | null;
};

const SiteConfigContext = createContext<SiteConfigContextValue | null>(null);

export function SiteConfigProvider({ children }: { children: ReactNode }) {
  const empty = useMemo(() => createEmptySiteConfig(), []);
  const [config, setConfig] = useState<SiteConfig>(empty);
  const [apiLoaded, setApiLoaded] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [publishedAt, setPublishedAt] = useState<string | null>(null);

  const reloadFromApi = useCallback(async () => {
    setApiLoaded(false);
    setApiError(null);

    const [contentRes, productsRes] = await Promise.allSettled([
      contentApi.getPublished(),
      productsApi.list({ limit: 100 }),
    ]);

    if (contentRes.status === "rejected" || productsRes.status === "rejected") {
      const reason =
        contentRes.status === "rejected"
          ? contentRes.reason
          : productsRes.status === "rejected"
            ? productsRes.reason
            : null;
      setApiError(
        reason instanceof Error ? reason.message : "Could not reach the server. Please try again."
      );
      setApiLoaded(true);
      return;
    }

    const patch: Partial<SiteConfig> = {
      ...sectionsToConfigPatch(contentRes.value.data),
      products: productsRes.value.data.map(apiProductToFrontend),
    };
    setPublishedAt(contentRes.value.publishedAt ?? null);
    setConfig(mergeSiteConfig(createEmptySiteConfig(), patch));
    setApiLoaded(true);
  }, []);

  useEffect(() => {
    queueMicrotask(() => {
      void reloadFromApi();
    });
  }, [reloadFromApi]);

  const setFullConfig = useCallback((next: SiteConfig) => {
    setConfig(mergeSiteConfig(createEmptySiteConfig(), next));
  }, []);

  const patchConfig = useCallback((partial: Partial<SiteConfig>) => {
    setConfig((prev) => mergeSiteConfig(prev, partial));
  }, []);

  const resetToDefaults = useCallback(() => {
    void reloadFromApi();
  }, [reloadFromApi]);

  const exportJson = useCallback(() => JSON.stringify(config, null, 2), [config]);

  const importJson = useCallback(
    (json: string): { ok: true } | { ok: false; error: string } => {
      try {
        const parsed = JSON.parse(json) as Partial<SiteConfig>;
        setConfig(mergeSiteConfig(createEmptySiteConfig(), parsed));
        return { ok: true };
      } catch (e) {
        return { ok: false, error: e instanceof Error ? e.message : "Invalid JSON" };
      }
    },
    []
  );

  const value = useMemo<SiteConfigContextValue>(
    () => ({
      config,
      setFullConfig,
      patchConfig,
      resetToDefaults,
      exportJson,
      importJson,
      reloadFromApi,
      apiLoaded,
      apiError,
      publishedAt,
    }),
    [config, setFullConfig, patchConfig, resetToDefaults, exportJson, importJson, reloadFromApi, apiLoaded, apiError, publishedAt]
  );

  return (
    <SiteConfigContext.Provider value={value}>
      {!apiLoaded ? (
        <div
          className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#fcf9f8] px-6"
          role="status"
          aria-busy="true"
          aria-label="Loading"
        >
          <div className="relative flex h-14 w-14 items-center justify-center">
            <div className="absolute inset-0 rounded-full border-4 border-pink-100 border-t-[#b90064] animate-spin" />
          </div>
          <p className="text-sm font-medium text-[#8e6f77]">Loading…</p>
        </div>
      ) : apiError ? (
        <ApiErrorFallback message={apiError} onRetry={() => void reloadFromApi()} />
      ) : (
        children
      )}
    </SiteConfigContext.Provider>
  );
}

export function useSiteConfig(): SiteConfigContextValue {
  const ctx = useContext(SiteConfigContext);
  if (!ctx) {
    throw new Error("useSiteConfig must be used within SiteConfigProvider");
  }
  return ctx;
}

/** Safe for optional use outside provider (returns null). */
export function useSiteConfigOptional(): SiteConfigContextValue | null {
  return useContext(SiteConfigContext);
}
