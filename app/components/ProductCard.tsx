"use client";

import { useState } from "react";
import type { Product } from "../data/siteData";
import StarRating from "./StarRating";
import { useSiteConfig } from "../site/SiteConfigProvider";
import Link from "next/link";

export default function ProductCard({ product }: { product: Product }) {
  const { config } = useSiteConfig();
  const { pricing, design } = config;
  const [added, setAdded] = useState(false);
  const displayPrice = (product.price * pricing.multiplyFromStoredPrice).toFixed(0);
  const displayOriginal = product.originalPrice
    ? (product.originalPrice * pricing.multiplyFromStoredPrice).toFixed(0)
    : null;

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  return (
    <Link href={`/shop/${product.id}`} className="group relative bg-white rounded-3xl overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 border border-pink-100 flex flex-col">
      {product.badge && (
        <span className="absolute top-4 left-4 z-10 bg-pink-500 text-white text-xs font-semibold px-3 py-1 rounded-full">
          {product.badge}
        </span>
      )}
      <div className="relative bg-gradient-to-br from-pink-50 to-rose-50 flex items-center justify-center h-52 overflow-hidden group-hover:scale-105 transition-transform duration-300">
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-full object-cover"
          loading="lazy"
        />
      </div>
      <div className="p-5 flex flex-col flex-1">
        <p className="text-xs text-pink-400 font-medium uppercase tracking-wider mb-1">
          {product.category}
        </p>
        <h3 className="font-semibold text-gray-800 text-base mb-2 leading-snug">
          {product.name}
        </h3>
        <div className="flex items-center gap-2 mb-3">
          <StarRating rating={product.rating} />
          <span className="text-xs text-gray-400">({product.reviews})</span>
        </div>
        <div className="flex items-center justify-between gap-2 mt-auto mb-4">
          <div className="flex items-center gap-2">
            <span className="text-xl font-bold" style={{ color: design.primary }}>
              {pricing.currencySymbol}
              {displayPrice}
            </span>
            {displayOriginal && (
              <span className="text-sm text-gray-400 line-through">
                {pricing.currencySymbol}
                {displayOriginal}
              </span>
            )}
          </div>
          {product.stock !== undefined && (
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${product.stock > 0 ? 'bg-green-50 text-green-600' : 'bg-rose-50 text-rose-600'}`}>
              {product.stock > 0 ? `${product.stock} In Stock` : 'Out of Stock'}
            </span>
          )}
        </div>
        <button
          onClick={handleAdd}
          className={`w-full py-2.5 rounded-2xl text-sm font-semibold transition-all duration-200 active:scale-95 ${
            added
              ? "bg-green-50 text-white"
              : "bg-pink-50 text-pink-600 hover:bg-pink-500 hover:text-white border border-pink-200 hover:border-pink-500"
          }`}
        >
          {added ? "✓ Added to Cart" : "Add to Cart"}
        </button>
      </div>
    </Link>
  );
}
