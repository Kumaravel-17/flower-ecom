"use client";

import Link from "next/link";
import Reveal from "../components/Reveal";
import { BANNER_STYLES } from "../lib/bannerStyles";
import { useSiteConfig } from "../site/SiteConfigProvider";

export default function AtelierStory() {
  const { config } = useSiteConfig();
  const { brand, atelierStory: story } = config;
  const hasStory =
    Boolean(
      story.eyebrow ||
        story.titleBefore ||
        story.titleItalic ||
        story.titleAfter ||
        story.paragraph1 ||
        story.paragraph2 ||
        story.image ||
        story.highlights.length ||
        story.steps.length
    );

  if (!hasStory) return null;

  return (
    <section className="py-20 sm:py-24 bg-white border-y border-[#f0e2e8]">
      <div className={BANNER_STYLES.container}>
        {/* Top split: editorial photo + rich story */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Framed studio image */}
          <Reveal variant="left" className="lg:col-span-5">
            <div className="relative">
              <div className="rounded-t-[180px] rounded-b-2xl border border-[#e8d5dd] bg-[#fcf9f8] p-2.5">
                <div className="relative aspect-[4/4.8] w-full overflow-hidden rounded-t-[170px] rounded-b-xl bg-[#f8eff3]">
                  {story.image && (
                    <img
                      src={story.image}
                      alt={story.imageAlt || brand.name}
                      className="w-full h-full object-cover transition-transform duration-1000 hover:scale-105"
                    />
                  )}
                </div>
              </div>

              {(story.badgeValue || story.badgeLabel) && (
                <div className="floating-card hidden sm:block absolute -bottom-5 -right-5 rounded-2xl bg-[#181115] text-white px-5 py-4 ambient-shadow border border-white/10">
                  <p className="font-eb-garamond italic text-2xl leading-none">{story.badgeValue}</p>
                  <p className="font-dm-sans text-[10px] font-semibold uppercase tracking-[0.18em] text-white/65 mt-1.5">
                    {story.badgeLabel}
                  </p>
                </div>
              )}
            </div>
          </Reveal>

          {/* Story copy + highlights + CTAs */}
          <Reveal variant="right" delay={120} className="lg:col-span-7 space-y-6">
            {story.eyebrow && (
              <span className={BANNER_STYLES.sectionEyebrow}>
                {story.eyebrow}
              </span>
            )}

            <h2 className="font-eb-garamond text-[36px] leading-[42px] sm:text-[46px] sm:leading-[52px] tracking-tight text-[#1c1b1b]">
              {story.titleBefore}{" "}
              {story.titleItalic && (
                <span className="italic text-[var(--site-primary,#db2777)]">{story.titleItalic}</span>
              )}{" "}
              {story.titleAfter}
            </h2>

            <div className="space-y-4 font-dm-sans text-[16px] leading-[27px] text-[#5a3f47] max-w-2xl">
              {story.paragraph1 && <p>{story.paragraph1}</p>}
              {story.paragraph2 && <p>{story.paragraph2}</p>}
            </div>

            {/* 4-column studio stats */}
            {story.highlights.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 py-6 border-y border-[#efe2e8]">
                {story.highlights.map((item, i) => (
                  <div key={`${item.label}-${i}`}>
                    <p className="font-eb-garamond italic text-3xl text-[#1c1b1b] leading-none">
                      {item.value}
                    </p>
                    <p className="font-dm-sans text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8e6f77] mt-1.5">
                      {item.label}
                    </p>
                  </div>
                ))}
              </div>
            )}

            <div className={`${BANNER_STYLES.buttonGroup} pt-1`}>
              {story.primaryCtaLabel && (
                <Link href={story.primaryCtaHref || "/shop"} className={BANNER_STYLES.buttonPrimary}>
                  {story.primaryCtaLabel} <span className="ml-2">→</span>
                </Link>
              )}
              {story.secondaryCtaLabel && (
                <Link href={story.secondaryCtaHref || "/about"} className={BANNER_STYLES.buttonSecondary}>
                  {story.secondaryCtaLabel}
                </Link>
              )}
            </div>
          </Reveal>
        </div>

        {/* Bottom 3-step craft process strip */}
        {story.steps.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-16 pt-12 border-t border-[#f0e2e8]">
            {story.steps.map((item, i) => (
              <Reveal key={`${item.step}-${i}`} delay={i * 110}>
                <div className="h-full rounded-2xl bg-[#fcf9f8] border border-[#f0e2e8] p-7 transition-all duration-500 hover:-translate-y-1 hover:border-[#dfb8c8] hover:shadow-[0_18px_40px_-24px_rgba(105,36,67,0.2)]">
                  <span className="font-eb-garamond italic text-3xl text-[var(--site-primary,#db2777)] block mb-3">
                    {item.step}
                  </span>
                  <h3 className="font-eb-garamond text-[22px] font-medium text-[#1c1b1b] mb-2">
                    {item.title}
                  </h3>
                  <p className="font-dm-sans text-sm leading-relaxed text-[#5a3f47]">
                    {item.desc}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
