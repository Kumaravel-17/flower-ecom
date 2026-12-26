"use client";

import type { Product } from "../data/siteData";
import { resolveDisplayOriginalPrice, resolveDisplayPrice } from "../lib/api";
import { useCart } from "../site/CartProvider";
import { useSiteConfig } from "../site/SiteConfigProvider";

export default function ProductCard({
  product,
  showPrice,
  squareImage = false,
}: {
  product: Product;
  showPrice?: boolean;
  squareImage?: boolean;
}) {
  const { config } = useSiteConfig();
  const { items, addItem, removeItem } = useCart();
  const { pricing, design } = config;
  const displayPriceVisible = showPrice ?? pricing.showPrice !== false;
  const matchingItems = items.filter((item) => item.productId === String(product.id));
  const added = matchingItems.length > 0;
  const displayPrice = resolveDisplayPrice(product, pricing).toLocaleString("en-IN");
  const rawOriginal = resolveDisplayOriginalPrice(product, pricing);
  const displayOriginal = rawOriginal ? rawOriginal.toLocaleString("en-IN") : null;

  const handleAdd = () => {
    if (added) {
      matchingItems.forEach((item) => removeItem(item.key));
    } else {
      addItem(product, 1, "Standard");
    }
  };

  return (
    <div className="group relative h-full bg-white rounded-2xl overflow-hidden border border-[#f0e2e8] transition-all duration-500 hover:-translate-y-1 hover:border-[#dfb8c8] hover:shadow-[0_24px_48px_-24px_rgba(105,36,67,0.22)] flex flex-col">
      {product.badge && (
        <span className="absolute top-3.5 left-3.5 z-10 bg-white/92 backdrop-blur-sm text-[#1c1b1b] border border-[#ebd7df] text-[10px] font-dm-sans font-semibold uppercase tracking-[0.14em] px-3 py-1 rounded-full">
          {product.badge}
        </span>
      )}

      <div className={squareImage ? "px-4 pt-4" : ""}>
        <div className={`relative bg-[#f8eff3] aspect-[4/3] overflow-hidden ${squareImage ? "rounded-none" : ""}`}>
          {product.image && (
            <img
              src={product.image}
              alt={product.name}
              className={`w-full h-full object-cover transition-transform duration-700 group-hover:scale-105 ${squareImage ? "rounded-none" : ""}`}
            />
          )}
        </div>
      </div>

      <div className="p-4 sm:p-5 flex flex-col flex-1">
        <p className="font-dm-sans text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8e6f77] mb-1">
          {product.category}
        </p>
        <h3 className="font-eb-garamond text-[21px] leading-[25px] font-medium text-[#1c1b1b] mb-2 group-hover:text-[#b90064] transition-colors">
          {product.name}
        </h3>

        {displayPriceVisible && (
          <div className="flex items-baseline gap-2 mt-auto mb-3.5">
            <span className="font-dm-sans text-lg font-semibold tabular-nums" style={{ color: design.primary }}>
              {pricing.currencySymbol}
              {displayPrice}
            </span>
            {displayOriginal && (
              <span className="font-dm-sans text-xs text-[#9b848b] line-through tabular-nums">
                {pricing.currencySymbol}
                {displayOriginal}
              </span>
            )}
          </div>
        )}

        <button
          type="button"
          onClick={handleAdd}
          className={`w-full py-2.5 rounded-full font-dm-sans text-[13px] font-semibold tracking-[0.04em] transition-all duration-300 active:scale-[0.98] ${
            !displayPriceVisible ? "mt-auto" : ""
          } ${
            added
              ? "bg-[var(--site-primary,#db2777)] text-white border border-[var(--site-primary,#db2777)]"
              : "bg-[#f9eff3] text-[var(--site-primary,#db2777)] border border-[#e8d5dd] group-hover:bg-[var(--site-primary,#db2777)] group-hover:text-white group-hover:border-[var(--site-primary,#db2777)]"
          }`}
        >
          {added ? "✓ Added" : "Add to Bag"}
        </button>
      </div>
    </div>
  );
}
