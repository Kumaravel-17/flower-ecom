"use client";

import Link from "next/link";
import { useSiteConfig } from "../site/SiteConfigProvider";
import ProductCard from "../components/ProductCard";

export default function FeaturedProducts() {
  const { config } = useSiteConfig();
  const { homeFeatured, products, design } = config;

  return (
    <section className="py-20 bg-gradient-to-b from-pink-50/50 to-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col md:flex-row items-start md:items-end justify-between mb-10 sm:mb-14 gap-4">
          <div>
            <span
              className="font-semibold text-sm uppercase tracking-widest"
              style={{ color: design.primary }}
            >
              {homeFeatured.kicker}
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-gray-900 mt-2">{homeFeatured.title}</h2>
          </div>
          <Link
            href="/shop"
            className="font-semibold text-sm hover:underline underline-offset-4 flex items-center gap-1 group"
            style={{ color: design.primary }}
          >
            {homeFeatured.viewAllLabel}
            <span className="group-hover:translate-x-1 transition-transform duration-200">→</span>
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
}
