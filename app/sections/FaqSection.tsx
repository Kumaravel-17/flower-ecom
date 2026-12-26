"use client";

import { useState } from "react";
import Reveal from "../components/Reveal";
import { BANNER_STYLES } from "../lib/bannerStyles";
import { useSiteConfig } from "../site/SiteConfigProvider";

export default function FaqSection() {
  const { config } = useSiteConfig();
  const { faq, design } = config;
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  if (!faq.title && !faq.image && faq.items.length === 0) return null;

  return (
    <section className="py-16 sm:py-24 bg-[#fcf9f8] border-t border-[#f2e6eb]">
      <div className={BANNER_STYLES.container}>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Left side image */}
          {faq.image && (
            <Reveal variant="left" className="lg:col-span-5">
              <div className="rounded-t-[180px] rounded-b-2xl border border-[#e8d5dd] bg-white p-2.5">
                <div className="relative aspect-[4/4.8] w-full overflow-hidden rounded-t-[170px] rounded-b-xl bg-[#f8eff3]">
                  <img
                    src={faq.image}
                    alt={faq.imageAlt || faq.title || "FAQ"}
                    className="w-full h-full object-cover transition-transform duration-1000 hover:scale-105"
                  />
                </div>
              </div>
            </Reveal>
          )}

          {/* Right side heading & questions */}
          <div className={faq.image ? "lg:col-span-7" : "lg:col-span-12 max-w-3xl mx-auto w-full"}>
            <Reveal
              className={`mb-10 space-y-2.5 ${faq.image ? "text-left" : "text-center"}`}
            >
              {faq.eyebrow && (
                <span className={BANNER_STYLES.sectionEyebrow}>{faq.eyebrow}</span>
              )}
              {faq.title && (
                <h2 className={BANNER_STYLES.sectionTitle}>{faq.title}</h2>
              )}
              {faq.subtitle && (
                <p
                  className={`${BANNER_STYLES.description} ${
                    faq.image ? "max-w-xl" : "max-w-xl mx-auto"
                  }`}
                >
                  {faq.subtitle}
                </p>
              )}
            </Reveal>

            <div className="space-y-4">
              {faq.items.map((item, i) => {
                const isOpen = openIndex === i;
                return (
                  <Reveal key={`${item.question}-${i}`} delay={i * 70}>
                    <div
                      className={`rounded-2xl border bg-white transition-all duration-300 ${
                        isOpen
                          ? "border-[#dfb8c8] shadow-[0_18px_40px_-24px_rgba(105,36,67,0.2)]"
                          : "border-[#f0e2e8] hover:border-[#dfb8c8]"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setOpenIndex(isOpen ? null : i)}
                        aria-expanded={isOpen}
                        className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left sm:px-7 sm:py-5"
                      >
                        <span className="font-eb-garamond text-[18px] sm:text-[23px] font-medium leading-snug text-[#1c1b1b]">
                          {item.question}
                        </span>
                        <span
                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-all duration-300 ${
                            isOpen
                              ? "rotate-45 text-white border-transparent"
                              : "border-[#ebd7df] bg-[#f9eff3] text-[#5a3f47]"
                          }`}
                          style={
                            isOpen
                              ? { backgroundColor: design.primary || "#b90064" }
                              : undefined
                          }
                          aria-hidden
                        >
                          <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 5v14M5 12h14" />
                          </svg>
                        </span>
                      </button>

                      <div
                        className={`grid transition-all duration-300 ease-in-out ${
                          isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                        }`}
                      >
                        <div className="overflow-hidden">
                          <p className="px-5 pb-5 sm:px-7 sm:pb-6 font-dm-sans text-[14px] sm:text-[15px] leading-relaxed text-[#5a3f47]">
                            {item.answer}
                          </p>
                        </div>
                      </div>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
