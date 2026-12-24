"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import ApiErrorFallback from "../components/ApiErrorFallback";
import ProductCard from "../components/ProductCard";
import Reveal from "../components/Reveal";
import type { Product } from "../data/siteData";
import { apiProductToFrontend, productsApi, type ProductQuery } from "../lib/api";
import { BANNER_STYLES } from "../lib/bannerStyles";
import { useSiteConfig } from "../site/SiteConfigProvider";

type SortKey = NonNullable<ProductQuery["sort"]>;

export default function ShopClient() {
  const { config } = useSiteConfig();
  const { shopHero, shopSidebar, design } = config;

  const [selectedFlowerTypes, setSelectedFlowerTypes] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<SortKey>("featured");
  const [flowerName, setFlowerName] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const [apiItems, setApiItems] = useState<Product[]>([]);
  const [apiTotal, setApiTotal] = useState(0);
  const [apiPages, setApiPages] = useState(1);
  const [apiTypes, setApiTypes] = useState<string[]>([]);
  const [apiError, setApiError] = useState<string | null>(null);
  const [retryTick, setRetryTick] = useState(0);
  const [loadedKey, setLoadedKey] = useState("");
  const requestKey = `${debouncedSearch}|${selectedFlowerTypes.join(",")}|${sortBy}|${currentPage}|${retryTick}`;
  const loading = loadedKey !== requestKey;

  const itemsPerPage = 6;

  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(flowerName.trim());
    }, 250);
    return () => clearTimeout(t);
  }, [flowerName]);

  useEffect(() => {
    let active = true;
    productsApi
      .list({
        search: debouncedSearch || undefined,
        types: selectedFlowerTypes.length ? selectedFlowerTypes : undefined,
        sort: sortBy,
        page: currentPage,
        limit: itemsPerPage,
      })
      .then((res) => {
        if (!active) return;
        setApiError(null);
        setApiItems(res.data.map(apiProductToFrontend));
        setApiTotal(res.total);
        setApiPages(Math.max(1, res.pages));
        setApiTypes(Array.isArray(res.types) ? res.types : []);
      })
      .catch((err) => {
        if (!active) return;
        setApiError(err instanceof Error ? err.message : "Could not load products. Please try again.");
        setApiItems([]);
        setApiTotal(0);
        setApiPages(1);
        setApiTypes([]);
      })
      .finally(() => {
        if (active) setLoadedKey(requestKey);
      });

    return () => {
      active = false;
    };
  }, [debouncedSearch, selectedFlowerTypes, sortBy, currentPage, requestKey]);

  const flowerTypes = apiTypes;
  const totalCount = apiTotal;
  const totalPages = apiPages;
  const displayedProducts = apiItems;

  if (!loading && apiError) {
    return (
      <ApiErrorFallback
        message={apiError}
        onRetry={() => setRetryTick((n) => n + 1)}
      />
    );
  }

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleFlowerTypeToggle = (type: string) => {
    setSelectedFlowerTypes((prev) =>
      prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type]
    );
    setCurrentPage(1);
  };

  return (
    <div className="min-h-screen" style={{ backgroundColor: design.pageBackground }}>
      <section className="relative h-[540px] sm:h-[600px] w-full flex items-center overflow-hidden mb-16 sm:mb-20 border-b border-[#efe2e8]">
        <div className="absolute inset-0 w-full h-full">
          {shopHero.image && (
            <img alt="Shop hero" className="ken-burns w-full h-full object-cover object-center" src={shopHero.image} />
          )}
          <div
            className="absolute inset-0"
            style={{ background: BANNER_STYLES.overlay }}
          />
        </div>
        <div className={`relative ${BANNER_STYLES.container}`}>
          <div className="max-w-xl space-y-6">
            <span
              className={`${BANNER_STYLES.eyebrow} hero-enter`}
              style={{ color: design.accent, backgroundColor: `${design.accent}22`, animationDelay: "60ms" }}
            >
              {shopHero.eyebrow}
            </span>
            <h1 className={`${BANNER_STYLES.title} hero-enter`} style={{ animationDelay: "160ms" }}>
              {shopHero.title}
            </h1>
            <p className={`${BANNER_STYLES.description} hero-enter`} style={{ animationDelay: "260ms" }}>
              {shopHero.description}
            </p>
            <div className={`${BANNER_STYLES.buttonGroup} hero-enter pt-2`} style={{ animationDelay: "360ms" }}>
              <Link
                href="/shop"
                className={BANNER_STYLES.buttonPrimary}
                style={{ backgroundColor: design.primary }}
              >
                {shopHero.primaryCta}
              </Link>
              <Link
                href="/about"
                className={BANNER_STYLES.buttonSecondary}
                style={{ borderColor: design.primary, color: design.primary }}
              >
                {shopHero.secondaryCta}
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-[1280px] mx-auto px-6 grid grid-cols-1 md:grid-cols-12 items-start gap-10 pb-24">
        <aside className="md:col-span-3 md:sticky md:top-28 flex flex-col gap-6">
          <div className="rounded-2xl bg-white border border-[#f0e2e8] p-6 space-y-7">
            <h3 className="font-eb-garamond italic text-[26px] leading-[32px] text-[#1c1b1b] pb-3 border-b border-[#f1e4e9]">
              Filter By
            </h3>
            <div className="flex flex-col gap-7">
              <div className="flex flex-col gap-3">
                <span className="font-dm-sans text-[#8e6f77] uppercase tracking-[0.16em] text-[10px] font-semibold">
                  Flower Name
                </span>
                <input
                  type="text"
                  value={flowerName}
                  onChange={(e) => {
                    setFlowerName(e.target.value);
                    setCurrentPage(1);
                  }}
                  placeholder="Search bouquets…"
                  className="w-full px-4 py-2.5 rounded-full border border-[#e8d5dd] bg-[#fcf9f8] text-sm text-[#1c1b1b] placeholder-[#9b848b] focus:outline-none focus:border-[#b90064] focus:bg-white transition-colors"
                />
              </div>

              <div className="flex flex-col gap-3">
                <span className="font-dm-sans text-[#8e6f77] uppercase tracking-[0.16em] text-[10px] font-semibold">
                  Flower Type
                </span>
                <div className="space-y-2.5 max-h-[260px] overflow-y-auto pr-1">
                  {flowerTypes.map((type) => (
                    <label key={type} className="flex items-center gap-3 cursor-pointer group text-sm">
                      <input
                        type="checkbox"
                        checked={selectedFlowerTypes.includes(type)}
                        onChange={() => handleFlowerTypeToggle(type)}
                        className="w-4 h-4 rounded border-[#e2bdc7] accent-[#b90064] focus:ring-[#b90064]"
                      />
                      <span className="font-dm-sans text-[#5a3f47] group-hover:text-[#1c1b1b] transition-colors">{type}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="p-7 rounded-2xl border border-[#ebd7df] bg-[#f8eff3] space-y-3">
            <span className="text-2xl block" aria-hidden>
              🌿
            </span>
            <h4 className="font-eb-garamond italic text-[24px] leading-[30px] text-[#1c1b1b]">
              {shopSidebar.careTitle}
            </h4>
            <p className="font-dm-sans text-sm text-[#5a3f47] leading-relaxed">{shopSidebar.careBody}</p>
            {shopSidebar.readMoreLabel && (
              <Link
                className="inline-block font-dm-sans text-xs font-semibold uppercase tracking-[0.14em] text-[#b90064] border-b border-[#b90064]/50 pb-0.5 hover:border-[#b90064]"
                href="/about"
              >
                {shopSidebar.readMoreLabel}
              </Link>
            )}
          </div>
        </aside>

        <div className="md:col-span-9 flex flex-col gap-8 h-full">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-[#e5e2e1] pb-8 gap-4">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#b90064] mb-1">Curation</p>
              <h2 className="font-eb-garamond text-3xl text-gray-900">
                {loading ? (
                  <span className="inline-flex items-center gap-2 italic text-[#8e6f77]">
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#e2bdc7] border-t-[#b90064]" />
                    Loading arrangements…
                  </span>
                ) : (
                  <>
                    <span className="font-bold">{totalCount}</span> <span className="italic">Exquisite</span> Arrangements
                  </>
                )}
              </h2>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm text-[#5a3f47]">Sort by:</span>
              <select
                value={sortBy}
                onChange={(e) => {
                  setSortBy(e.target.value as SortKey);
                  setCurrentPage(1);
                }}
                className="bg-transparent border-none focus:ring-0 text-sm font-semibold text-[#1c1b1b] cursor-pointer"
              >
                <option value="featured">Featured</option>
                <option value="newest">Newest</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="name">Name (A–Z)</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7" aria-busy="true" aria-label="Loading products">
              {Array.from({ length: itemsPerPage }).map((_, i) => (
                <div
                  key={i}
                  className="bg-white rounded-2xl overflow-hidden border border-[#f0e2e8] animate-pulse flex flex-col"
                >
                  <div className="aspect-[4/3] bg-[#f8eff3]" />
                  <div className="p-4 sm:p-5 space-y-2.5 flex-1 flex flex-col">
                    <div className="h-2.5 w-16 rounded bg-[#f1e1e8]" />
                    <div className="h-6 w-3/4 rounded bg-[#efe5e9]" />
                    <div className="h-10 w-full rounded-full bg-[#f8eff3] mt-auto" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
              {displayedProducts.map((product, i) => (
                <Reveal key={product.id} delay={(i % 3) * 80} className="h-full">
                  <ProductCard product={product} showPrice={false} />
                </Reveal>
              ))}
            </div>
          )}

          {totalPages > 1 && (
            <div className="flex justify-center items-center gap-4 pt-12">
              <button
                type="button"
                onClick={() => handlePageChange(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
                className={`w-10 h-10 flex items-center justify-center rounded-full border text-sm transition-colors ${
                  currentPage === 1
                    ? "border-[#e2bdc7] text-[#5a3f47] cursor-not-allowed"
                    : "border-[#e2bdc7] text-[#5a3f47] hover:border-[#b90064] hover:text-[#b90064]"
                }`}
              >
                ←
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                <button
                  type="button"
                  key={page}
                  onClick={() => handlePageChange(page)}
                  className={`w-10 h-10 flex items-center justify-center rounded-full text-sm font-semibold transition-colors ${
                    currentPage === page
                      ? "text-white"
                      : "border border-[#e2bdc7] text-[#5a3f47] hover:bg-[#f6f3f2]"
                  }`}
                  style={currentPage === page ? { backgroundColor: design.primary } : undefined}
                >
                  {page}
                </button>
              ))}
              <button
                type="button"
                onClick={() => handlePageChange(Math.min(totalPages, currentPage + 1))}
                disabled={currentPage === totalPages}
                className={`w-10 h-10 flex items-center justify-center rounded-full border text-sm transition-colors ${
                  currentPage === totalPages
                    ? "border-[#e2bdc7] text-[#5a3f47] cursor-not-allowed"
                    : "border-[#e2bdc7] text-[#5a3f47] hover:border-[#b90064] hover:text-[#b90064]"
                }`}
              >
                →
              </button>
            </div>
          )}

          {displayedProducts.length === 0 && !loading && (
            <div className="rounded-2xl border border-dashed border-[#e5cfd8] bg-white text-center py-16 px-6">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-[#f8eff3] flex items-center justify-center">
                <span className="text-3xl">🌸</span>
              </div>
              <h3 className="font-eb-garamond italic text-[28px] leading-[34px] text-[#1c1b1b] mb-2">
                {flowerTypes.length === 0 && totalCount === 0 ? "No bouquets yet" : "No products found"}
              </h3>
              <p className="font-dm-sans text-sm text-[#8e6f77] mb-6">
                {flowerTypes.length === 0 && totalCount === 0
                  ? "Add your first flower bouquet from the admin panel."
                  : "Try adjusting your search or flower type filters."}
              </p>
              {flowerTypes.length === 0 && totalCount === 0 && (
                <Link href="/admin?section=products" className={BANNER_STYLES.buttonPrimary}>
                  Add Bouquet in Admin
                </Link>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
