"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { BANNER_STYLES } from "../lib/bannerStyles";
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

  const [previewOpen, setPreviewOpen] = useState(false);
  const [zoom, setZoom] = useState(1);

  const openPreview = () => {
    setZoom(1);
    setPreviewOpen(true);
  };
  const closePreview = () => {
    setPreviewOpen(false);
    setZoom(1);
  };
  const zoomOut = () => setZoom((z) => Math.max(0.5, Number((z - 0.25).toFixed(2))));
  const zoomIn = () => setZoom((z) => Math.min(3, Number((z + 0.25).toFixed(2))));

  useEffect(() => {
    if (!previewOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setPreviewOpen(false);
        setZoom(1);
      } else if (e.key === "+" || e.key === "=") {
        setZoom((z) => Math.min(3, Number((z + 0.25).toFixed(2))));
      } else if (e.key === "-") {
        setZoom((z) => Math.max(0.5, Number((z - 0.25).toFixed(2))));
      } else if (e.key === "0") {
        setZoom(1);
      }
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [previewOpen]);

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
            <button
              type="button"
              onClick={openPreview}
              aria-label={`View full image of ${product.name}`}
              className="block h-full w-full cursor-zoom-in focus:outline-none focus-visible:ring-2 focus-visible:ring-[#b90064]"
            >
              <img
                src={product.image}
                alt={product.name}
                className={`w-full h-full object-cover transition-transform duration-700 group-hover:scale-105 ${squareImage ? "rounded-none" : ""}`}
              />
            </button>
          )}
        </div>
      </div>

      <div className="p-4 sm:p-5 flex flex-col flex-1">
        <p className="font-dm-sans text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8e6f77] mb-1">
          {product.category}
        </p>
        <h3 className={`${BANNER_STYLES.cardTitle} mb-2 group-hover:text-[#b90064] transition-colors`}>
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
          className={`w-full px-7 py-3 rounded-full font-dm-sans text-[13px] font-semibold tracking-[0.04em] transition-all duration-300 active:scale-[0.98] ${
            !displayPriceVisible ? "mt-auto" : ""
          } ${
            added
              ? "bg-[var(--site-primary,#db2777)] text-white border border-[var(--site-primary,#db2777)]"
              : "bg-[#f9eff3] text-[var(--site-primary,#db2777)] border border-[#e8d5dd] group-hover:bg-[var(--site-primary,#db2777)] group-hover:text-white group-hover:border-[var(--site-primary,#db2777)]"
          }`}
        >
          {added ? "✓ Added" : "Add to Cart"}
        </button>
      </div>

      {previewOpen &&
        product.image &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-black/85 p-4 backdrop-blur-sm sm:p-8"
            role="dialog"
            aria-modal="true"
            aria-label={product.name}
            onClick={closePreview}
          >
            {/* Top controls: zoom + close */}
            <div
              className="fixed right-4 top-4 z-[101] flex items-center gap-2 sm:right-6 sm:top-6"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center gap-1 rounded-full bg-white/95 px-1.5 py-1 shadow-lg">
                <button
                  type="button"
                  onClick={zoomOut}
                  disabled={zoom <= 0.5}
                  aria-label="Zoom out"
                  className="flex h-8 w-8 items-center justify-center rounded-full text-lg font-semibold text-[#1c1b1b] transition-colors hover:bg-stone-100 disabled:opacity-35 disabled:hover:bg-transparent"
                >
                  −
                </button>
                <button
                  type="button"
                  onClick={() => setZoom(1)}
                  title="Reset zoom"
                  className="min-w-[3.25rem] text-center font-dm-sans text-xs font-semibold tabular-nums text-[#1c1b1b] hover:text-[#b90064]"
                >
                  {Math.round(zoom * 100)}%
                </button>
                <button
                  type="button"
                  onClick={zoomIn}
                  disabled={zoom >= 3}
                  aria-label="Zoom in"
                  className="flex h-8 w-8 items-center justify-center rounded-full text-lg font-semibold text-[#1c1b1b] transition-colors hover:bg-stone-100 disabled:opacity-35 disabled:hover:bg-transparent"
                >
                  +
                </button>
              </div>
              <button
                type="button"
                onClick={closePreview}
                aria-label="Close image preview"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-[#1c1b1b] shadow-lg transition-transform hover:scale-105"
              >
                <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div
              className="flex max-h-[82vh] max-w-[92vw] items-center justify-center overflow-auto rounded-xl"
              onClick={(e) => e.stopPropagation()}
            >
              <img
                src={product.image}
                alt={product.name}
                style={{
                  transform: `scale(${zoom})`,
                  transformOrigin: "center center",
                }}
                className="max-h-[82vh] max-w-[92vw] rounded-xl bg-white object-contain shadow-2xl transition-transform duration-200"
              />
            </div>

            <p className="mt-4 text-center font-dm-sans text-sm font-medium text-white/90">
              {product.name}
              {product.category ? ` · ${product.category}` : ""}
            </p>
          </div>,
          document.body
        )}
    </div>
  );
}
