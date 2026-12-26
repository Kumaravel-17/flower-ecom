"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import ProductCard from "../components/ProductCard";
import Reveal from "../components/Reveal";
import { resolveDisplayPrice, type ProductQuery } from "../lib/api";
import { BANNER_STYLES } from "../lib/bannerStyles";
import { useSiteConfig } from "../site/SiteConfigProvider";

type SortKey = NonNullable<ProductQuery["sort"]>;

export default function ShopClient() {
  const { config } = useSiteConfig();
  const { products, shopHero, shopSidebar, design, pricing } = config;

  const [selectedFlowerTypes, setSelectedFlowerTypes] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<SortKey>("featured");
  const [flowerName, setFlowerName] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const itemsPerPage = 6;

  // Derived strictly from backend products already fetched during initial page load
  const flowerTypes = useMemo(() => {
    const set = new Set(products.map((p) => p.category).filter(Boolean));
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [products]);

  const filteredAndSorted = useMemo(() => {
    const q = flowerName.trim().toLowerCase();
    const filtered = products.filter((product) => {
      if (selectedFlowerTypes.length > 0 && !selectedFlowerTypes.includes(product.category)) {
        return false;
      }
      if (
        q &&
        !product.name.toLowerCase().includes(q) &&
        !product.category.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === "price_asc") {
        return resolveDisplayPrice(a, pricing) - resolveDisplayPrice(b, pricing);
      }
      if (sortBy === "price_desc") {
        return resolveDisplayPrice(b, pricing) - resolveDisplayPrice(a, pricing);
      }
      if (sortBy === "name") {
        return a.name.localeCompare(b.name);
      }
      if (sortBy === "newest") {
        return String(b.id).localeCompare(String(a.id));
      }
      // featured: pinned first
      return Number(Boolean(b.featured)) - Number(Boolean(a.featured));
    });
  }, [products, selectedFlowerTypes, flowerName, sortBy, pricing]);

  const totalCount = filteredAndSorted.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / itemsPerPage));
  const safePage = Math.min(currentPage, totalPages);
  const displayedProducts = filteredAndSorted.slice(
    (safePage - 1) * itemsPerPage,
    safePage * itemsPerPage
  );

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
      <section className="relative min-h-[440px] sm:h-[600px] py-14 sm:py-0 w-full flex items-center overflow-hidden mb-10 sm:mb-20 border-b border-[#efe2e8]">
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

      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 grid grid-cols-1 md:grid-cols-12 items-start gap-8 md:gap-10 pb-16 sm:pb-24">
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
                <span className="font-bold">{totalCount}</span> <span className="italic">Exquisite</span> Arrangements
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

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {displayedProducts.map((product, i) => (
              <Reveal key={product.id} delay={(i % 3) * 80} className="h-full">
                <ProductCard product={product} />
              </Reveal>
            ))}
          </div>

          {totalPages > 1 && (
            <div className="flex justify-center items-center gap-4 pt-12">
              <button
                type="button"
                onClick={() => handlePageChange(Math.max(1, safePage - 1))}
                disabled={safePage === 1}
                className={`w-10 h-10 flex items-center justify-center rounded-full border text-sm transition-colors ${
                  safePage === 1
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
                    safePage === page
                      ? "text-white"
                      : "border border-[#e2bdc7] text-[#5a3f47] hover:bg-[#f6f3f2]"
                  }`}
                  style={safePage === page ? { backgroundColor: design.primary } : undefined}
                >
                  {page}
                </button>
              ))}
              <button
                type="button"
                onClick={() => handlePageChange(Math.min(totalPages, safePage + 1))}
                disabled={safePage === totalPages}
                className={`w-10 h-10 flex items-center justify-center rounded-full border text-sm transition-colors ${
                  safePage === totalPages
                    ? "border-[#e2bdc7] text-[#5a3f47] cursor-not-allowed"
                    : "border-[#e2bdc7] text-[#5a3f47] hover:border-[#b90064] hover:text-[#b90064]"
                }`}
              >
                →
              </button>
            </div>
          )}

          {displayedProducts.length === 0 && (
            <div className="rounded-2xl border border-dashed border-[#e5cfd8] bg-white text-center py-16 px-6">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-[#f8eff3] flex items-center justify-center">
                <span className="text-3xl">🌸</span>
              </div>
              <h3 className="font-eb-garamond italic text-[28px] leading-[34px] text-[#1c1b1b] mb-2">
                {products.length === 0 ? "No bouquets yet" : "No products found"}
              </h3>
              <p className="font-dm-sans text-sm text-[#8e6f77] mb-6">
                {products.length === 0
                  ? "Add your first flower bouquet from the admin panel."
                  : "Try adjusting your search or flower type filters."}
              </p>
              {products.length === 0 && (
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
