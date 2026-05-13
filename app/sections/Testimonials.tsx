"use client";

import { useSiteConfig } from "../site/SiteConfigProvider";

export default function Testimonials() {
  const { config } = useSiteConfig();
  const { testimonialsSection, testimonials, design } = config;

  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-10 sm:mb-14">
          <span className="font-semibold text-sm uppercase tracking-widest" style={{ color: design.primary }}>
            {testimonialsSection.eyebrow}
          </span>
          <h2 className="text-3xl sm:text-4xl font-black text-gray-900 mt-2">{testimonialsSection.title}</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
          {testimonials.map((t) => (
            <div
              key={t.name}
              className="bg-pink-50 rounded-2xl sm:rounded-3xl p-6 sm:p-8 border border-pink-100 hover:border-pink-300 hover:shadow-lg hover:-translate-y-1 transition-all duration-300"
            >
              <div className="flex mb-4">
                {[...Array(t.rating)].map((_, i) => (
                  <span key={i} className="text-pink-400 text-lg">
                    ★
                  </span>
                ))}
              </div>
              <p className="text-gray-600 text-sm leading-relaxed mb-6 italic">&ldquo;{t.text}&rdquo;</p>
              <div className="flex items-center gap-3">
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm"
                  style={{ backgroundColor: `${design.primary}33`, color: design.primary }}
                >
                  {t.avatar}
                </div>
                <div>
                  <p className="font-semibold text-gray-800 text-sm">{t.name}</p>
                  <p className="text-xs text-gray-400">{t.location}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
