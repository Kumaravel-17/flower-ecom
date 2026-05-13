"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  SITE_CONFIG_STORAGE_KEY,
  buildDefaultSiteConfig,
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
};

const SiteConfigContext = createContext<SiteConfigContextValue | null>(null);

function parseStored(raw: string | null): SiteConfig | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<SiteConfig>;
    return mergeSiteConfig(buildDefaultSiteConfig(), parsed);
  } catch {
    return null;
  }
}

export function SiteConfigProvider({ children }: { children: ReactNode }) {
  const defaults = useMemo(() => buildDefaultSiteConfig(), []);
  const [config, setConfig] = useState<SiteConfig>(defaults);
  const hydrated = useRef(false);

  useEffect(() => {
    const fromStorage = parseStored(
      typeof window !== "undefined" ? localStorage.getItem(SITE_CONFIG_STORAGE_KEY) : null
    );
    if (fromStorage) setConfig(fromStorage);
    hydrated.current = true;
  }, [defaults]);

  useEffect(() => {
    if (typeof window === "undefined" || !hydrated.current) return;
    try {
      localStorage.setItem(SITE_CONFIG_STORAGE_KEY, JSON.stringify(config));
    } catch {
      /* quota */
    }
  }, [config]);

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key !== SITE_CONFIG_STORAGE_KEY) return;
      const next = parseStored(e.newValue);
      if (next) setConfig(next);
      else setConfig(buildDefaultSiteConfig());
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const setFullConfig = useCallback((next: SiteConfig) => {
    setConfig(mergeSiteConfig(buildDefaultSiteConfig(), next));
  }, []);

  const patchConfig = useCallback((partial: Partial<SiteConfig>) => {
    setConfig((prev) => mergeSiteConfig(prev, partial));
  }, []);

  const resetToDefaults = useCallback(() => {
    const fresh = buildDefaultSiteConfig();
    setConfig(fresh);
    try {
      localStorage.removeItem(SITE_CONFIG_STORAGE_KEY);
    } catch {
      /* ignore */
    }
  }, []);

  const exportJson = useCallback(() => JSON.stringify(config, null, 2), [config]);

  const importJson = useCallback(
    (json: string): { ok: true } | { ok: false; error: string } => {
      try {
        const parsed = JSON.parse(json) as Partial<SiteConfig>;
        setConfig(mergeSiteConfig(buildDefaultSiteConfig(), parsed));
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
    }),
    [config, setFullConfig, patchConfig, resetToDefaults, exportJson, importJson]
  );

  return <SiteConfigContext.Provider value={value}>{children}</SiteConfigContext.Provider>;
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
