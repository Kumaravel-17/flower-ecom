"use client";

import { useEffect, useRef } from "react";
import { useSiteConfig } from "../site/SiteConfigProvider";

function FeatureIcon({ title }: { title: string }) {
  const baseClass = "w-6 h-6 text-pink-600";
  switch (title) {
    case "Farm Fresh":
      return (
        <svg className={baseClass} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          <path d="M12 8v8" />
          <path d="M8 12h8" />
        </svg>
      );
    case "Same-Day Delivery":
      return (
        <svg className={baseClass} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="1" y="3" width="15" height="13" rx="2" ry="2" />
          <path d="M16 8h4a2 2 0 012 2v7a2 2 0 01-2 2h-4" />
          <path d="M1 8h4" />
          <path d="M8 13h5" />
        </svg>
      );
    case "Artisan Arranged":
      return (
        <svg className={baseClass} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 2L2 7l10 5 10-5-10-5z" />
          <path d="M2 17l10 5 10-5" />
          <path d="M2 12l10 5 10-5" />
        </svg>
      );
    case "Personal Messages":
      return (
        <svg className={baseClass} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 11.5a8.38 8.38 0 01-.9 3.8 8.5 8.5 0 01-7.6 4.7 8.38 8.38 0 01-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 01-.9-3.8 8.5 8.5 0 014.7-7.6 8.38 8.38 0 013.8-.9h.5a8.48 8.48 0 018 8v.5z" />
        </svg>
      );
    default:
      return (
        <svg className={baseClass} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="9" />
          <path d="M12 8v4l3 3" />
        </svg>
      );
  }
}

export default function WhyUs() {
  const { config } = useSiteConfig();
  const { whySection, whyFeatures, trustBadges } = config;
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const cards = document.querySelectorAll(".why-card");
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
  }, [whyFeatures]);

  return (
    <section
      ref={sectionRef}
      className="relative py-24 bg-gray-50"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="text-center mb-16">
          <span className="inline-block bg-pink-100 text-pink-600 text-xs font-bold px-4 py-2 rounded-full uppercase tracking-widest mb-4">
            {whySection.eyebrow}
          </span>
          <h2 className="text-4xl sm:text-5xl font-black text-gray-900 mb-4">{whySection.title}</h2>
          <p className="text-gray-600 text-lg max-w-2xl mx-auto">{whySection.subtitle}</p>
        </div>

        {/* Feature Grid - 2x2 layout */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
          {whyFeatures.map((feat, i) => (
            <div
              key={feat.title}
              className="why-card group bg-white rounded-2xl p-8 shadow-sm border border-gray-100 hover:shadow-xl hover:border-pink-200 transition-all duration-300"
              style={{
                opacity: 0,
                transform: "translateY(20px)",
                transitionDelay: `${i * 100}ms`,
              }}
            >
              <div className="flex items-start gap-5">
                <div
                  className="w-14 h-14 rounded-xl bg-pink-50 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform duration-300 text-2xl"
                  aria-hidden
                >
                  {feat.icon ? feat.icon : <FeatureIcon title={feat.title} />}
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-pink-600 transition-colors">
                    {feat.title}
                  </h3>
                  <p className="text-gray-600 leading-relaxed">
                    {feat.desc}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Trust Badges */}
        <div className="bg-white rounded-3xl p-8 sm:p-12 shadow-sm border border-gray-100">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {trustBadges.map((badge, i) => (
              <div key={i} className="flex flex-col items-center">
                <span className="text-4xl mb-3">{badge.icon}</span>
                <h4 className="font-bold text-gray-900 mb-1">{badge.label}</h4>
                <p className="text-sm text-gray-500">{badge.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
