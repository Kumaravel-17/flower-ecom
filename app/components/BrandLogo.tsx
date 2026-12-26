"use client";

import type { SiteBrand } from "../site/siteConfig";

export default function BrandLogo({
  brand,
  className = "h-full w-full object-cover",
}: {
  brand: Pick<SiteBrand, "logoImage" | "logoEmoji" | "name">;
  className?: string;
}) {
  if (brand.logoImage) {
    return (
      /* eslint-disable-next-line @next/next/no-img-element */
      <img
        src={brand.logoImage}
        alt={brand.name || "Store logo"}
        className={className}
      />
    );
  }
  if (brand.logoEmoji) {
    return <span aria-hidden>{brand.logoEmoji}</span>;
  }
  return null;
}
