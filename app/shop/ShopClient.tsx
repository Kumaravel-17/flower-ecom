"use client";

import { useMemo, useState } from "react";
import ProductCard from "../components/ProductCard";
import { useSiteConfig } from "../site/SiteConfigProvider";
import Link from "next/link";

export default function ShopClient() {
  const { config } = useSiteConfig();
  const { products, shopHero, shopSidebar, design } = config;

  const [selectedFlowerTypes, setSelectedFlowerTypes] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState("featured");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [flowerName, setFlowerName] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const flowerTypes = useMemo(() => {
    const set = new Set(products.map((p) => p.category));
    return Array.from(set).sort();
  }, [products]);

  const itemsPerPage = 6;

  const filteredProducts = products.filter((product) => {
    if (selectedFlowerTypes.length > 0 && !selectedFlowerTypes.includes(product.category)) return false;
    if (flowerName && !product.name.toLowerCase().includes(flowerName.toLowerCase())) return false;
    if (minPrice && product.price < Number(minPrice)) return false;
    if (maxPrice && product.price > Number(maxPrice)) return false;
    return true;
  });

  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortBy === "price-low") return a.price - b.price;
    if (sortBy === "price-high") return b.price - a.price;
    if (sortBy === "rating") return b.rating - a.rating;
    if (sortBy === "newest") return b.id - a.id;
    return 0;
  });

  const totalPages = Math.ceil(sortedProducts.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const displayedProducts = sortedProducts.slice(startIndex, endIndex);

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
      <section className="relative h-[614px] min-h-[500px] w-full flex items-center overflow-hidden mb-[120px]">
        <div className="absolute inset-0 w-full h-full">
          <img alt="Shop hero" className="w-full h-full object-cover object-center" src={shopHero.image} />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(to right, rgba(252, 249, 248, 0.9) 10%, rgba(252, 249, 248, 0.4) 30%, rgba(252, 249, 248, 0) 100%)",
            }}
          />
        </div>
        <div className="relative w-full max-w-[1280px] mx-auto px-6">
          <div className="max-w-xl">
            <span
              className="font-['DM_Sans'] text-[14px] leading-[20px] tracking-[0.05em] font-semibold px-3 py-1 rounded-full mb-6 inline-block"
              style={{ color: design.accent, backgroundColor: `${design.accent}22` }}
            >
              {shopHero.eyebrow}
            </span>
            <h1 className="font-['EB_Garamond'] text-[64px] leading-[72px] tracking-tight text-[#1c1b1b] mb-6 italic">
              {shopHero.title}
            </h1>
            <p className="font-['DM_Sans'] text-[18px] leading-[28px] text-[#5a3f47] mb-10 leading-relaxed">
              {shopHero.description}
            </p>
            <div className="flex gap-4">
              <a
                href="/shop"
                className="inline-flex items-center px-8 py-4 text-white rounded-full font-['DM_Sans'] font-semibold hover:scale-105 transition-transform duration-300"
                style={{ backgroundColor: design.accent }}
              >
                {shopHero.primaryCta}
              </a>
              <a
                href="/about"
                className="inline-flex items-center px-8 py-4 rounded-full font-['DM_Sans'] font-semibold transition-colors border"
                style={{ borderColor: design.primary, color: design.primary }}
              >
                {shopHero.secondaryCta}
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Items List */}
      <div className="max-w-[1280px] mx-auto px-6 mb-12">
        <div className="flex items-center gap-4 overflow-x-auto pb-4 scrollbar-hide">
          {products.slice(0, 8).map((product) => (
            <Link
              key={product.id}
              href={`/shop/${product.id}`}
              className="flex-shrink-0 w-48 bg-white rounded-2xl p-4 shadow-sm hover:shadow-md transition-all border border-pink-100 group"
            >
              <div className="relative h-32 mb-3 overflow-hidden rounded-xl">
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                {product.badge && (
                  <span className="absolute top-2 left-2 bg-pink-500 text-white text-[10px] font-semibold px-2 py-0.5 rounded-full">
                    {product.badge}
                  </span>
                )}
              </div>
              <h4 className="font-semibold text-sm text-gray-800 mb-1 truncate">{product.name}</h4>
              <p className="text-lg font-bold text-pink-600">${product.price.toFixed(2)}</p>
            </Link>
          ))}
        </div>
      </div>

      <div className="max-w-[1280px] mx-auto px-6 grid grid-cols-1 md:grid-cols-12 gap-10 pb-[120px]">
        <aside className="md:col-span-3 space-y-10">
          <div>
            <h3 className="font-['EB_Garamond'] text-[24px] leading-[32px] font-medium text-[#1c1b1b] mb-6">
              Filter By
            </h3>
            <div className="space-y-8 xl:space-y-16">
              <div className="flex flex-col gap-4">
                <span className="font-['DM_Sans'] text-[#1c1b1b] uppercase tracking-widest text-[11px] font-semibold">
                  Flower Name
                </span>
                <input
                  type="text"
                  value={flowerName}
                  onChange={(e) => {
                    setFlowerName(e.target.value);
                    setCurrentPage(1);
                  }}
                  placeholder="Search by name..."
                  className="w-full px-4 py-2.5 rounded-xl border border-[#e2bdc7] bg-white text-sm text-[#1c1b1b] placeholder-[#8e6f77] focus:outline-none focus:border-[#b90064] focus:ring-1 focus:ring-[#b90064] transition-colors"
                />
              </div>

              <div className="flex flex-col gap-4">
                <span className="font-['DM_Sans'] text-[#1c1b1b] uppercase tracking-widest text-[11px] font-semibold">
                  Flower Type
                </span>
                <div className="space-y-2 max-h-[240px] overflow-y-auto pr-1">
                  {flowerTypes.map((type) => (
                    <label key={type} className="flex items-center gap-3 cursor-pointer group">
                      <input
                        type="checkbox"
                        checked={selectedFlowerTypes.includes(type)}
                        onChange={() => handleFlowerTypeToggle(type)}
                        className="w-5 h-5 rounded border-[#e2bdc7] text-[#b90064] focus:ring-[#b90064]"
                      />
                      <span className="text-[#5a3f47] group-hover:text-[#b90064] transition-colors">{type}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-4">
                <span className="font-['DM_Sans'] text-[#1c1b1b] uppercase tracking-widest text-[11px] font-semibold">
                  Price Range
                </span>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    value={minPrice}
                    onChange={(e) => {
                      setMinPrice(e.target.value);
                      setCurrentPage(1);
                    }}
                    placeholder="Min"
                    className="w-full px-3 py-2 rounded-xl border border-[#e2bdc7] bg-white text-sm text-[#1c1b1b] placeholder-[#8e6f77] focus:outline-none focus:border-[#b90064] focus:ring-1 focus:ring-[#b90064] transition-colors"
                  />
                  <span className="text-[#8e6f77] text-sm">-</span>
                  <input
                    type="number"
                    value={maxPrice}
                    onChange={(e) => {
                      setMaxPrice(e.target.value);
                      setCurrentPage(1);
                    }}
                    placeholder="Max"
                    className="w-full px-3 py-2 rounded-xl border border-[#e2bdc7] bg-white text-sm text-[#1c1b1b] placeholder-[#8e6f77] focus:outline-none focus:border-[#b90064] focus:ring-1 focus:ring-[#b90064] transition-colors"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="p-8 rounded-xl space-y-4" style={{ backgroundColor: `${design.accent}22` }}>
            <span className="text-3xl" style={{ color: design.primary }}>
              🌿
            </span>
            <h4 className="font-['EB_Garamond'] text-[24px] leading-[32px] font-medium text-[#3e001e]">
              {shopSidebar.careTitle}
            </h4>
            <p className="text-sm text-[#8e004b] leading-relaxed">{shopSidebar.careBody}</p>
            <a
              className="inline-block font-['DM_Sans'] font-semibold border-b"
              style={{ color: design.primary, borderColor: design.primary }}
              href="#"
            >
              {shopSidebar.readMoreLabel}
            </a>
          </div>
        </aside>

        <div className="md:col-span-9 space-y-8">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-[#e5e2e1] pb-8 gap-4">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#b90064] mb-1">Curation</p>
              <h2 className="font-eb-garamond text-3xl text-gray-900">
                <span className="font-bold">{sortedProducts.length}</span> <span className="italic">Exquisite</span> Arrangements
              </h2>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm text-[#5a3f47]">Sort by:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-transparent border-none focus:ring-0 text-sm font-semibold text-[#1c1b1b] cursor-pointer"
              >
                <option value="featured">Featured</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="rating">Rating</option>
                <option value="newest">Newest</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {displayedProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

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

          {sortedProducts.length === 0 && (
            <div className="text-center py-16">
              <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-[#eadce1] flex items-center justify-center">
                <span className="text-4xl">🔍</span>
              </div>
              <h3 className="font-['EB_Garamond'] text-[24px] leading-[32px] font-medium text-[#1c1b1b] mb-2">
                No products found
              </h3>
              <p className="font-['DM_Sans'] text-[#665c60]">
                Try adjusting your filters to find what you&apos;re looking for.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
