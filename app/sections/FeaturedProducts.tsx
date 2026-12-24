"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import ProductCard from "../components/ProductCard";
import Reveal from "../components/Reveal";
import type { Product } from "../data/siteData";
import { apiProductToFrontend, productsApi } from "../lib/api";
import { BANNER_STYLES } from "../lib/bannerStyles";
import { useSiteConfig } from "../site/SiteConfigProvider";

export default function FeaturedProducts() {
  const { config } = useSiteConfig();
  const { homeFeatured, products } = config;
  const featuredFromBackend = products.filter((p) => p.featured).slice(0, 6);
  const [featured, setFeatured] = useState<Product[] | null>(null);

  useEffect(() => {
    let active = true;
    productsApi
      .list({ featured: true, limit: 6 })
      .then((res) => {
        if (!active) return;
        setFeatured(res.data.map(apiProductToFrontend));
      })
      .catch(() => {
        if (active) setFeatured([]);
      });
    return () => {
      active = false;
    };
  }, []);

  const displayed = featured ?? featuredFromBackend;

  return (
    <section className="py-14 sm:py-16 bg-[#fcf9f8]">
      <div className={BANNER_STYLES.container}>
        <Reveal className="flex flex-col md:flex-row items-start md:items-end justify-between mb-8 sm:mb-10 gap-4">
          <div className="space-y-1.5">
            <span className={BANNER_STYLES.sectionEyebrow}>{homeFeatured.kicker}</span>
            <h2 className={BANNER_STYLES.sectionTitle}>{homeFeatured.title}</h2>
          </div>
          <Link
            href="/shop"
            className="font-dm-sans text-[13px] font-semibold uppercase tracking-[0.12em] text-[var(--site-primary,#db2777)] border-b border-[var(--site-primary,#db2777)]/40 pb-1 hover:border-[var(--site-primary,#db2777)] flex items-center gap-2 group transition-colors"
          >
            {homeFeatured.viewAllLabel}
            <span className="group-hover:translate-x-1 transition-transform duration-200">→</span>
          </Link>
        </Reveal>

        {displayed.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#e5cfd8] bg-white px-6 py-14 text-center">
            <p className="font-eb-garamond italic text-2xl text-[#1c1b1b] mb-2">
              {products.length === 0 ? "No bouquets available yet" : "No pinned bouquets yet"}
            </p>
            <p className="font-dm-sans text-sm text-[#8e6f77] mb-6">
              {products.length === 0
                ? "Add your first bouquet in the admin panel to showcase it here."
                : "Pin a product in Admin → Products to feature it on the home page."}
            </p>
            <Link href="/admin?section=products" className={BANNER_STYLES.buttonPrimary}>
              {products.length === 0 ? "Add Bouquet in Admin" : "Pin Bouquets in Admin"}
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayed.map((product, i) => (
              <Reveal key={product.id} delay={(i % 3) * 90} className="h-full">
                <ProductCard product={product} squareImage />
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
