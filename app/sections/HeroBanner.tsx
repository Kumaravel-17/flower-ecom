"use client";

import { useSiteConfig } from "../site/SiteConfigProvider";

export default function HeroBanner() {
  const { config } = useSiteConfig();
  const { homeHero: h, design } = config;

  return (
    <main
      className="relative min-h-[921px] flex items-center pt-10 pb-20 md:py-0"
      style={{ backgroundColor: design.heroBlush }}
    >
      <div className="max-w-[1280px] mx-auto px-6 grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
        <div className="md:col-span-6 space-y-8">
          <div
            className="inline-block px-4 py-1.5 rounded-full text-[12px] font-bold tracking-widest uppercase font-dm-sans"
            style={{ backgroundColor: `${design.accent}1a`, color: design.accent }}
          >
            {h.tagline}
          </div>
          <h1 className="font-eb-garamond text-[64px] leading-[72px] tracking-tight text-[#1c1b1b]">
            {h.headingLinePrefix}{" "}
            <span className="font-eb-garamond italic font-light">{h.headingItalicWord}</span>{" "}
            {h.headingLineMid}{" "}
            <span className="font-eb-garamond italic" style={{ color: design.accent }}>
              {h.headingHighlightWord}
            </span>
          </h1>
          <p className="font-dm-sans text-[18px] leading-[28px] text-[#5a3f47] max-w-lg">{h.subheading}</p>
          <div className="flex flex-wrap gap-4 pt-4">
            <button
              type="button"
              className="text-white px-8 py-4 rounded-full font-bold flex items-center hover:scale-105 transition-transform duration-200 font-dm-sans"
              style={{
                backgroundColor: design.accent,
                boxShadow: "0 20px 40px -10px rgba(230, 0, 126, 0.08)",
              }}
            >
              {h.cta} <span className="ml-2">→</span>
            </button>
            <button
              type="button"
              className="px-8 py-4 rounded-full font-bold transition-colors duration-200 font-dm-sans border"
              style={{ borderColor: design.accent, color: design.accent }}
            >
              {h.ctaSecondary}
            </button>
          </div>

          <div className="flex flex-wrap gap-6 pt-8 border-t border-[#8e6f77]/10">
            {[h.trust1, h.trust2, h.trust3].map((line) => (
              <div key={line} className="flex items-center text-sm text-[#5a3f47] font-medium font-dm-sans">
                <span className="mr-2 text-[18px]" style={{ color: design.accent }}>
                  ✓
                </span>
                {line}
              </div>
            ))}
          </div>
        </div>

        <div className="md:col-span-6 relative flex justify-center items-center py-20 md:py-0">
          <div className="absolute w-[300px] h-[300px] md:w-[500px] md:h-[500px] bg-[#eadce1]/30 rounded-full blur-3xl opacity-60" />
          <div
            className="relative w-[280px] h-[280px] md:w-[480px] md:h-[480px] bg-white/40 rounded-full border border-white/60 flex items-center justify-center overflow-hidden"
            style={{ boxShadow: "0 20px 40px -10px rgba(230, 0, 126, 0.08)" }}
          >
            <img
              className="w-full h-full object-cover transform hover:scale-110 transition-transform duration-700"
              alt="Hero bouquet"
              src={h.heroImage}
            />
          </div>

          <div
            className="absolute -top-4 left-0 md:-left-10 bg-white p-4 rounded-xl flex items-center space-x-3 z-10"
            style={{ boxShadow: "0 20px 40px -10px rgba(230, 0, 126, 0.08)" }}
          >
            <div
              className="w-10 h-10 rounded-full flex items-center justify-center"
              style={{ backgroundColor: `${design.accent}1a` }}
            >
              <span className="text-xl" style={{ color: design.accent }}>
                🌸
              </span>
            </div>
            <div>
              <div className="text-xs font-bold text-[#5a3f47] uppercase tracking-tighter font-dm-sans">
                {h.floatingSpotlightName}
              </div>
              <div className="text-lg font-bold font-dm-sans" style={{ color: design.accent }}>
                {h.floatingSpotlightPrice}
              </div>
            </div>
          </div>

          <div
            className="absolute top-1/2 -right-4 md:-right-8 text-white px-6 py-3 rounded-xl z-10 flex flex-col items-center"
            style={{
              backgroundColor: design.accent,
              boxShadow: "0 20px 40px -10px rgba(230, 0, 126, 0.08)",
            }}
          >
            <span className="text-sm font-bold uppercase tracking-tight font-dm-sans">{h.freeDeliveryTitle}</span>
            <span className="text-[10px] opacity-90 uppercase font-dm-sans">{h.freeDeliverySubtitle}</span>
          </div>

          <div
            className="absolute bottom-4 left-10 md:left-20 bg-white/90 backdrop-blur-md p-4 rounded-xl flex items-center space-x-3 z-10 border border-white/50"
            style={{ boxShadow: "0 20px 40px -10px rgba(230, 0, 126, 0.08)" }}
          >
            <div className="flex">
              <span className="text-yellow-400 text-[24px]">⭐</span>
            </div>
            <div>
              <div className="text-sm font-bold text-[#1c1b1b] font-dm-sans">{h.ratingLine}</div>
              <div className="text-[10px] text-[#5a3f47] uppercase font-dm-sans">{h.reviewsLine}</div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
