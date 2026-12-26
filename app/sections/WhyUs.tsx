"use client";

import Reveal from "../components/Reveal";
import { BANNER_STYLES } from "../lib/bannerStyles";
import { useSiteConfig } from "../site/SiteConfigProvider";

export default function WhyUs() {
  const { config } = useSiteConfig();
  const { whySection, whyFeatures, trustBadges } = config;

  return (
    <section className="py-16 sm:py-24 bg-[#f8eff3] border-y border-[#eedde4] overflow-hidden">
      <div className={BANNER_STYLES.container}>
        <Reveal className="text-center mb-16 space-y-3">
          <span className={BANNER_STYLES.sectionEyebrow}>{whySection.eyebrow}</span>
          <h2 className={BANNER_STYLES.sectionTitle}>{whySection.title}</h2>
          <p className={`${BANNER_STYLES.description} max-w-2xl mx-auto`}>{whySection.subtitle}</p>
        </Reveal>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-14">
          {whyFeatures.map((feat, i) => (
            <Reveal key={feat.title} delay={i * 90} variant={i % 2 === 0 ? "left" : "right"}>
              <div className="group h-full bg-white rounded-2xl p-6 sm:p-9 border border-[#f0e2e8] transition-all duration-500 hover:-translate-y-1 hover:border-[#dfb8c8] hover:shadow-[0_22px_44px_-24px_rgba(105,36,67,0.22)]">
                <div className="flex items-start gap-4 sm:gap-5">
                  <div
                    className="w-14 h-14 rounded-full bg-[#f9eff3] border border-[#f0e0e7] flex items-center justify-center shrink-0 text-2xl transition-all duration-500 group-hover:scale-110 group-hover:rotate-6"
                    aria-hidden
                  >
                    {feat.icon || "✨"}
                  </div>
                  <div>
                    <h3 className="font-eb-garamond text-[24px] font-medium text-[#1c1b1b] mb-2 group-hover:text-[var(--site-primary,#db2777)] transition-colors">
                      {feat.title}
                    </h3>
                    <p className="font-dm-sans text-[15px] text-[#5a3f47] leading-relaxed">
                      {feat.desc}
                    </p>
                  </div>
                </div>
              </div>
            </Reveal>
          ))}
        </div>

        {/* Hairline trust strip */}
        <Reveal variant="scale" delay={120}>
          <div className="rounded-2xl bg-white border border-[#f0e2e8] px-4 py-7 sm:px-10 sm:py-9">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center md:divide-x md:divide-[#f0e2e8]">
              {trustBadges.map((badge, i) => (
                <div key={i} className="group flex flex-col items-center px-2">
                  <span
                    className="text-3xl mb-2.5 transition-transform duration-300 group-hover:scale-125 group-hover:-translate-y-1"
                    aria-hidden
                  >
                    {badge.icon}
                  </span>
                  <h4 className="font-eb-garamond text-xl font-medium text-[#1c1b1b]">{badge.label}</h4>
                  <p className="font-dm-sans text-xs tracking-[0.04em] text-[#8e6f77] mt-1">{badge.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
