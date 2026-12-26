"use client";

import type { SiteBrand } from "../site/siteConfig";

export default function BrandLogo({
  brand,
  className = "h-full w-auto object-contain",
  blend = false,
}: {
  brand: Pick<SiteBrand, "logoImage" | "logoEmoji" | "name">;
  className?: string;
  blend?: boolean;
}) {
  if (brand.logoImage) {
    return (
      /* eslint-disable-next-line @next/next/no-img-element */
      <img
        src={brand.logoImage}
        alt={brand.name || "Store logo"}
        className={`${className}${blend ? " mix-blend-multiply" : ""}`}
      />
    );
  }
  if (brand.logoEmoji) {
    return <span aria-hidden>{brand.logoEmoji}</span>;
  }
  return null;
}
