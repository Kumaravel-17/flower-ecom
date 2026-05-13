"use client";

import { useEffect, useRef } from "react";
import { useSiteConfig } from "../site/SiteConfigProvider";

function OccasionIcon({ label }: { label: string }) {
  const base = "w-8 h-8 sm:w-10 sm:h-10 text-pink-500";
  switch (label) {
    case "Wedding":
      return (
        <svg className={base} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
        </svg>
      );
    case "Birthday":
      return (
        <svg className={base} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 11h16v9a2 2 0 01-2 2H6a2 2 0 01-2-2v-9z" />
          <path d="M4 11a4 4 0 014-4h8a4 4 0 014 4" />
          <path d="M9 7V5a3 3 0 016 0v2" />
          <path d="M12 15v3" />
        </svg>
      );
    case "Romance":
      return (
        <svg className={base} viewBox="0 0 24 24" fill="currentColor" stroke="none">
          <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
        </svg>
      );
    case "Gifting":
      return (
        <svg className={base} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="8" width="18" height="4" rx="1" />
          <path d="M12 8v13" />
          <path d="M19 12v7a2 2 0 01-2 2H7a2 2 0 01-2-2v-7" />
          <path d="M7.5 8a2.5 2.5 0 010-5 2.5 2.5 0 012.5 2.5" />
          <path d="M16.5 8a2.5 2.5 0 010-5 2.5 2.5 0 012.5 2.5" />
        </svg>
      );
    case "Sympathy":
      return (
        <svg className={base} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 22c-4.97-4.5-8-7.58-8-11.5C4 6.92 7.13 4 10.5 4c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3" />
          <path d="M9 12c0 2-1 4-3 5" />
        </svg>
      );
    case "Celebration":
      return (
        <svg className={base} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M5.8 11.3L2 22l10.7-3.79" />
          <path d="M4 3h.01M22 8h.01M15 2h.01M22 20h.01M2 2l20 20" />
          <path d="M14 5l.58 2.42A3 3 0 0016.9 9.7l2.4.58-2.4.58a3 3 0 00-2.32 2.28L14 15l-.58-2.42A3 3 0 0011.1 10.3L8.7 9.72l2.4-.58a3 3 0 002.32-2.28L14 5z" />
        </svg>
      );
    default:
      return (
        <svg className={base} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="9" />
          <path d="M12 8v4l3 3" />
        </svg>
      );
  }
}

export default function Occasions() {
  const { config } = useSiteConfig();
  const { occasions, occasionsSection } = config;
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const cards = document.querySelectorAll<HTMLElement>(".occ-card");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            (entry.target as HTMLElement).style.opacity = "1";
            (entry.target as HTMLElement).style.transform = "translateY(0)";
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -40px 0px" }
    );
    cards.forEach((card) => observer.observe(card));
    return () => observer.disconnect();
  }, [occasions]);

  return (
    <section
      ref={sectionRef}
      className="relative py-20 overflow-hidden min-h-[600px] bg-white"
    >
      {/* Dot grid */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: "radial-gradient(circle, rgba(212,83,126,0.18) 1px, transparent 1px)",
          backgroundSize: "28px 28px",
        }}
      />

      

      {/* Header */}
      <div className="relative z-10 text-center mb-14">
        <p className="text-xs font-medium tracking-[0.2em] uppercase text-pink-500 mb-2">
          {occasionsSection.eyebrow}
        </p>
        <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-gray-900 leading-tight">
          {occasionsSection.titleBefore}{" "}
          <em className="italic text-pink-500">{occasionsSection.titleEm}</em>{" "}
          {occasionsSection.titleAfter}
        </h2>
      </div>

      {/* Grid */}
      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 grid grid-cols-2 sm:grid-cols-3 gap-5 sm:gap-6">
        {occasions.map((occ, i) => (
          <a
            key={occ.label}
            href={`/occasions/${occ.label.toLowerCase().replace(/\s+/g, "-")}`}
            className="occ-card group relative flex flex-col items-center rounded-3xl p-6 sm:p-8 cursor-pointer overflow-hidden"
            style={{
              opacity: 0,
              transform: "translateY(24px)",
              transitionDelay: `${i * 60}ms`,
              background: "white",
              border: "2px solid transparent",
              backgroundImage: "linear-gradient(white, white), linear-gradient(135deg, #fce7f3 0%, #fda4af 100%)",
              backgroundOrigin: "border-box",
              backgroundClip: "padding-box, border-box",
            }}
            onMouseEnter={(e) => {
              const el = e.currentTarget;
              el.style.transform = "translateY(-4px) scale(1.02)";
              el.style.boxShadow = "0 20px 40px -12px rgba(236,72,153,0.3)";
            }}
            onMouseLeave={(e) => {
              const el = e.currentTarget;
              el.style.transform = "translateY(0) scale(1)";
              el.style.boxShadow = "none";
            }}
          >
            {/* Background glow on hover */}
            <div className="absolute inset-0 bg-gradient-to-br from-pink-50 to-rose-100 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

            {/* Icon container */}
            <div className="relative z-10 w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-br from-pink-100 to-rose-200 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300 shadow-sm">
              {occ.icon ? (
                <span className="text-2xl sm:text-3xl leading-none select-none" aria-hidden>
                  {occ.icon}
                </span>
              ) : (
                <OccasionIcon label={occ.label} />
              )}
            </div>

            <div className="relative z-10 text-center">
              <h3 className="text-base sm:text-lg font-bold text-gray-800 mb-1.5 group-hover:text-pink-600 transition-colors">
                {occ.label}
              </h3>
              <p className="text-xs sm:text-sm text-gray-500">
                {occ.count}
              </p>
            </div>

            {/* Arrow indicator */}
            <div className="absolute bottom-4 right-4 w-8 h-8 rounded-full bg-pink-100 flex items-center justify-center opacity-0 group-hover:opacity-100 group-hover:translate-x-0 translate-x-2 transition-all duration-300">
              <svg className="w-4 h-4 text-pink-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12h14" /><path d="M12 5l7 7-7 7" />
              </svg>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}