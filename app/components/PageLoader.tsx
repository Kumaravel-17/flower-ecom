"use client";

import { useSiteConfigOptional } from "../site/SiteConfigProvider";
import BrandLogo from "./BrandLogo";

export default function PageLoader({
  label,
  size = "page",
}: {
  label?: string;
  size?: "screen" | "page" | "inline";
}) {
  const ctx = useSiteConfigOptional();
  const brand = ctx?.config.brand;
  const text = label ?? (brand?.name ? `Loading ${brand.name}…` : "Loading…");
  const hasBrandLogo = Boolean(brand?.logoImage || brand?.logoEmoji);

  const heightClass =
    size === "screen"
      ? "min-h-screen bg-[#fcf9f8]"
      : size === "inline"
        ? "py-16"
        : "min-h-[60vh] bg-[#fcf9f8]";

  return (
    <div
      className={`${heightClass} flex flex-col items-center justify-center gap-4 px-6`}
      role="status"
      aria-busy="true"
      aria-label={text}
    >
      <div className="relative flex h-14 w-14 items-center justify-center">
        <div className="absolute inset-0 rounded-full border-4 border-pink-100 border-t-[#b90064] animate-spin" />
        {hasBrandLogo && brand ? (
          <span className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-full text-xl">
            <BrandLogo brand={brand} />
          </span>
        ) : (
          <span className="text-xl" aria-hidden>
            🌸
          </span>
        )}
      </div>
      <p className="font-dm-sans text-sm font-medium text-[#8e6f77]">{text}</p>
    </div>
  );
}
