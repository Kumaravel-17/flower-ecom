"use client";

import Reveal from "../components/Reveal";
import { BANNER_STYLES } from "../lib/bannerStyles";
import { useSiteConfig } from "../site/SiteConfigProvider";

export default function Testimonials() {
  const { config } = useSiteConfig();
  const { testimonialsSection, testimonials } = config;

  return (
    <section id="testimonials" className="scroll-mt-20 py-16 sm:py-24 bg-white border-t border-[#f2e6eb]">
      <div className={BANNER_STYLES.container}>
        <Reveal className="text-center mb-14 space-y-2.5">
          <span className={BANNER_STYLES.sectionEyebrow}>{testimonialsSection.eyebrow}</span>
          <h2 className={BANNER_STYLES.sectionTitle}>{testimonialsSection.title}</h2>
        </Reveal>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.map((t, i) => (
            <Reveal key={t.name} delay={i * 110}>
              <div className="group relative flex h-full flex-col rounded-2xl bg-[#fcf9f8] border border-[#f0e2e8] p-6 sm:p-8 transition-all duration-500 hover:-translate-y-1.5 hover:border-[#dfb8c8] hover:shadow-[0_22px_44px_-24px_rgba(105,36,67,0.2)]">
                <span
                  className="font-eb-garamond text-6xl leading-none text-[#e6c8d5] select-none -mb-3 transition-transform duration-500 origin-left group-hover:scale-110 group-hover:text-[var(--site-primary,#db2777)]/40"
                  aria-hidden
                >
                  “
                </span>
                <p className={`${BANNER_STYLES.cardDescription} italic text-[#1c1b1b] mb-7 flex-1`}>
                  {t.text}
                </p>
                <div className="flex items-center gap-3 pt-5 border-t border-[#efe2e8]">
                  <div className="w-10 h-10 rounded-full bg-[#f5e1ea] border border-[#ebd0dc] flex items-center justify-center font-dm-sans font-semibold text-xs text-[var(--site-primary,#db2777)] transition-transform duration-300 group-hover:scale-110">
                    {t.avatar}
                  </div>
                  <div>
                    <p className="font-dm-sans font-semibold text-[#1c1b1b] text-sm">{t.name}</p>
                    <p className="font-dm-sans text-xs tracking-[0.04em] text-[#8e6f77]">{t.location}</p>
                  </div>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
