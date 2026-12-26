"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import BrandLogo from "../components/BrandLogo";
import { useSiteConfig } from "../site/SiteConfigProvider";

const socialIcons = [
  {
    label: "Instagram",
    svg: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" width="17" height="17">
        <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
      </svg>
    ),
  },
  {
    label: "Facebook",
    svg: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" width="17" height="17">
        <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
      </svg>
    ),
  },
  {
    label: "Pinterest",
    svg: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" width="17" height="17">
        <path d="M12 2C6.477 2 2 6.477 2 12c0 4.236 2.636 7.855 6.356 9.312-.088-.791-.167-2.005.035-2.868.181-.78 1.172-4.97 1.172-4.97s-.299-.598-.299-1.482c0-1.388.806-2.428 1.808-2.428.853 0 1.267.64 1.267 1.408 0 .858-.546 2.14-.828 3.33-.236.995.499 1.806 1.476 1.806 1.771 0 2.993-2.27 2.993-4.966 0-2.043-1.38-3.57-3.872-3.57-2.818 0-4.584 2.108-4.584 4.473 0 .814.24 1.386.617 1.829.173.204.197.286.134.522-.045.172-.148.586-.19.75-.061.243-.248.330-.455.240-1.275-.524-1.872-1.93-1.872-3.513C5.5 8.32 7.87 5.5 12.359 5.5c3.59 0 5.989 2.6 5.989 5.392 0 3.699-2.063 6.476-5.104 6.476-1.022 0-1.985-.553-2.314-1.175l-.628 2.406c-.228.876-.843 1.973-1.256 2.639.947.292 1.953.45 2.954.45 5.523 0 10-4.477 10-10S17.523 2 12 2z" />
      </svg>
    ),
  },
  {
    label: "Twitter / X",
    svg: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" width="16" height="16">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    ),
  },
];

export default function Footer() {
  const { config } = useSiteConfig();
  const { brand, footer, footerColumns, design } = config;
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const isAdmin = (usePathname() || "").startsWith("/admin");

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email && email.includes("@")) setSubscribed(true);
  };

  if (isAdmin) return null;

  return (
    <footer className="bg-[#181115] text-[#d9c7cf]">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 pt-14 sm:pt-20 pb-10 sm:pb-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12">
          <div className="lg:col-span-2">
            <Link href="/" className="flex items-center gap-3 mb-6 w-fit group">
              {(brand.logoImage || brand.logoEmoji) && (
                <span className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-white/10 border border-white/15 text-xl transition-transform duration-300 group-hover:scale-105 select-none">
                  <BrandLogo brand={brand} />
                </span>
              )}
              <div className="leading-none min-w-0">
                <div className="font-eb-garamond italic text-[24px] sm:text-[28px] font-medium text-white leading-none">
                  {brand.name}
                </div>
                <div
                  className="font-dm-sans text-[8px] sm:text-[9px] font-semibold tracking-[0.14em] sm:tracking-[0.26em] uppercase mt-1"
                  style={{ color: "#f48bb6" }}
                >
                  {brand.tagline}
                </div>
              </div>
            </Link>

            <p className="font-dm-sans text-sm text-[#bfa8b2] leading-relaxed mb-7 max-w-sm">
              {footer.tagline}
            </p>

            {subscribed ? (
              <div className="flex items-center gap-3 rounded-2xl border border-[#f48bb6]/30 bg-white/5 px-4 py-3 mb-6 max-w-sm">
                <span className="text-lg">🌸</span>
                <div>
                  <p className="text-sm font-semibold text-white">Welcome to {brand.name}.</p>
                  <p className="text-xs text-[#f48bb6]">Check your inbox for your studio welcome note.</p>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="mb-7 max-w-sm">
                <p className="font-dm-sans text-[11px] font-semibold text-[#d9c7cf] uppercase tracking-[0.18em] mb-3">
                  {footer.newsletterEyebrow}
                </p>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="your@email.com"
                    className="flex-1 min-w-0 px-4 py-2.5 rounded-full bg-white/5 border border-white/15 text-sm text-white placeholder-[#967e88] focus:outline-none focus:border-[#f48bb6] transition-colors"
                  />
                  <button
                    type="submit"
                    className="hover:brightness-110 active:scale-95 text-white font-semibold px-5 py-2.5 rounded-full text-sm transition-all shrink-0"
                    style={{ backgroundColor: design.primary }}
                  >
                    Join
                  </button>
                </div>
              </form>
            )}

            <div className="flex items-center gap-2.5">
              {socialIcons.map((s) => (
                <a
                  key={s.label}
                  href="#"
                  aria-label={s.label}
                  className="w-9 h-9 rounded-full border border-white/12 bg-white/5 flex items-center justify-center transition-all duration-200 text-[#d9c7cf] hover:text-white hover:bg-[var(--site-primary,#db2777)] hover:border-[var(--site-primary,#db2777)]"
                >
                  {s.svg}
                </a>
              ))}
            </div>
          </div>

          {footerColumns.map((col) => (
            <div key={col.title}>
              <h4 className="font-dm-sans text-white font-semibold text-[11px] uppercase tracking-[0.2em] mb-5">
                {col.title}
              </h4>
              <ul className="flex flex-col gap-3">
                {col.links
                  .filter((link) => {
                    if (typeof link === "string") return true;
                    return !link.isAdmin && !/^\/admin(\/|$|\?)/i.test(link.href || "");
                  })
                  .map((link, idx) => {
                    const label = typeof link === "string" ? link : link.label;
                    const href = typeof link === "string" ? "#" : link.href;
                    return (
                      <li key={`${col.title}-${label}-${idx}`}>
                        <Link
                          href={href}
                          className="font-dm-sans text-sm text-[#bfa8b2] hover:text-white transition-colors duration-150"
                        >
                          {label}
                        </Link>
                      </li>
                    );
                  })}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="font-dm-sans text-xs text-[#967e88] text-center sm:text-left">
            © {new Date().getFullYear()} {brand.name} {brand.tagline}. All rights reserved. {footer.copyrightLine}
          </p>
          <div className="flex items-center gap-6 flex-wrap justify-center">
            {(footer.legalLinks ?? []).map((item) => (
              <Link
                key={item.label}
                href={item.href || "#"}
                className="font-dm-sans text-xs text-[#967e88] hover:text-white transition-colors"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
