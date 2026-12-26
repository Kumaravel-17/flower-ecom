"use client";

import Link from "next/link";
import Reveal from "../components/Reveal";
import { BANNER_STYLES } from "../lib/bannerStyles";
import { useSiteConfig } from "../site/SiteConfigProvider";

export default function Occasions() {
  const { config } = useSiteConfig();
  const { occasions, occasionsSection } = config;

  return (
    <section className="relative py-16 sm:py-24 bg-[#f8eff3] overflow-hidden">
      <div
        className="drift-slow pointer-events-none absolute -top-24 left-1/4 h-[300px] w-[300px] rounded-full bg-white/50 blur-3xl"
        aria-hidden
      />
      <div className={`${BANNER_STYLES.container} relative`}>
        <Reveal className="text-center mb-14 space-y-2.5">
          <p className={BANNER_STYLES.sectionEyebrow}>{occasionsSection.eyebrow}</p>
          <h2 className={BANNER_STYLES.sectionTitle}>
            {occasionsSection.titleBefore}{" "}
            <span className="text-[var(--site-primary,#db2777)]">{occasionsSection.titleEm}</span>{" "}
            {occasionsSection.titleAfter}
          </h2>
        </Reveal>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5 sm:gap-6">
          {occasions.map((occ, i) => (
            <Reveal key={occ.label} delay={i * 75} variant="scale">
              <Link
                href={`/shop?search=${encodeURIComponent(occ.label)}`}
                className="group relative flex h-full flex-col items-center text-center rounded-2xl bg-white border border-[#eedde4] p-5 sm:p-9 transition-all duration-500 hover:-translate-y-1.5 hover:border-[#dfb8c8] hover:shadow-[0_24px_48px_-22px_rgba(105,36,67,0.24)]"
              >
                <div className="w-16 h-16 rounded-full bg-[#f9eff3] border border-[#f0e0e7] flex items-center justify-center mb-5 transition-all duration-500 group-hover:scale-110 group-hover:-rotate-6">
                  <span className="text-2xl leading-none select-none" aria-hidden>
                    {occ.icon || "🌸"}
                  </span>
                </div>

                <h3 className="font-eb-garamond text-[20px] sm:text-[24px] font-medium text-[#1c1b1b] mb-1 group-hover:text-[var(--site-primary,#db2777)] transition-colors">
                  {occ.label}
                </h3>
                <p className="font-dm-sans text-xs tracking-[0.04em] text-[#8e6f77]">
                  {occ.count}
                </p>

                <span className="mt-4 inline-flex items-center gap-1 font-dm-sans text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--site-primary,#db2777)]">
                  Explore <span className="transition-transform duration-300 group-hover:translate-x-1">→</span>
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
