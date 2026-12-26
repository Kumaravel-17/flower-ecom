"use client";

import { useState } from "react";
import Reveal from "../components/Reveal";
import { BANNER_STYLES } from "../lib/bannerStyles";
import { useSiteConfig } from "../site/SiteConfigProvider";

export default function Newsletter() {
  const { config } = useSiteConfig();
  const { newsletter, design } = config;
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim()) {
      setSubscribed(true);
      setEmail("");
      setTimeout(() => setSubscribed(false), 3000);
    }
  };

  return (
    <section className="relative py-14 sm:py-20 bg-[#f8eff3] border-t border-[#eedde4] overflow-hidden">
      <div className="drift-slow pointer-events-none absolute -right-16 -bottom-16 h-64 w-64 rounded-full bg-white/50 blur-3xl" aria-hidden />
      <div className="relative max-w-2xl mx-auto text-center px-4 sm:px-6">
        <Reveal variant="scale">
          <div className="rounded-3xl bg-white/85 backdrop-blur-sm border border-[#eedde4] px-5 py-10 sm:px-12 sm:py-12 ambient-shadow">
            <span className="floating-card inline-block text-2xl mb-3" aria-hidden>
              {newsletter.emoji}
            </span>
            <h2 className={`${BANNER_STYLES.sectionTitle} mb-3`}>{newsletter.title}</h2>
            <p className={`${BANNER_STYLES.description} max-w-md mx-auto mb-8`}>{newsletter.description}</p>
            <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your@email.com"
                className="flex-1 px-5 py-3.5 rounded-full border border-[#e5cfd8] bg-white text-[#1c1b1b] placeholder-[#9b848b] text-sm focus:outline-none focus:border-[var(--site-primary,#db2777)] transition-colors"
                required
              />
              <button
                type="submit"
                className="btn-sheen font-dm-sans font-semibold px-7 py-3.5 rounded-full text-sm text-white transition-all duration-300 whitespace-nowrap hover:-translate-y-0.5 hover:brightness-110 active:scale-95"
                style={{ backgroundColor: design.primary }}
              >
                {subscribed ? "Subscribed ✓" : newsletter.buttonLabel}
              </button>
            </form>
            <p className="font-dm-sans text-xs text-[#8e6f77] mt-4">{newsletter.footnote}</p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
