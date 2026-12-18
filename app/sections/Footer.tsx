"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { useSiteConfig } from "../site/SiteConfigProvider";

const socialIcons = [
  {
    label: "Instagram",
    svg: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" width="18" height="18">
        <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
      </svg>
    ),
  },
  {
    label: "Facebook",
    svg: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" width="18" height="18">
        <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
      </svg>
    ),
  },
  {
    label: "Pinterest",
    svg: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" width="18" height="18">
        <path d="M12 2C6.477 2 2 6.477 2 12c0 4.236 2.636 7.855 6.356 9.312-.088-.791-.167-2.005.035-2.868.181-.78 1.172-4.97 1.172-4.97s-.299-.598-.299-1.482c0-1.388.806-2.428 1.808-2.428.853 0 1.267.64 1.267 1.408 0 .858-.546 2.14-.828 3.33-.236.995.499 1.806 1.476 1.806 1.771 0 2.993-2.27 2.993-4.966 0-2.043-1.38-3.57-3.872-3.57-2.818 0-4.584 2.108-4.584 4.473 0 .814.24 1.386.617 1.829.173.204.197.286.134.522-.045.172-.148.586-.19.75-.061.243-.248.330-.455.240-1.275-.524-1.872-1.93-1.872-3.513C5.5 8.32 7.87 5.5 12.359 5.5c3.59 0 5.989 2.6 5.989 5.392 0 3.699-2.063 6.476-5.104 6.476-1.022 0-1.985-.553-2.314-1.175l-.628 2.406c-.228.876-.843 1.973-1.256 2.639.947.292 1.953.45 2.954.45 5.523 0 10-4.477 10-10S17.523 2 12 2z" />
      </svg>
    ),
  },
  {
    label: "Twitter / X",
    svg: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" width="18" height="18">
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
    <footer className="bg-gray-900 text-gray-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          <div className="lg:col-span-2">
            <a href="/" className="flex items-center gap-2.5 mb-5 w-fit group">
              <span className="text-3xl group-hover:scale-110 transition-transform duration-200 select-none">
                {brand.logoEmoji}
              </span>
              <div>
                <div className="text-xl font-black text-white leading-none tracking-tight">{brand.name}</div>
                <div
                  className="text-[9px] font-bold tracking-[0.2em] uppercase leading-none mt-0.5 opacity-90"
                  style={{ color: design.primary }}
                >
                  {brand.tagline}
                </div>
              </div>
            </a>

            <p className="text-sm text-gray-400 leading-relaxed mb-6 max-w-xs">{footer.tagline}</p>

            {subscribed ? (
              <div
                className="flex items-center gap-3 rounded-2xl border px-4 py-3 mb-6"
                style={{
                  backgroundColor: `${design.primary}33`,
                  borderColor: `${design.primary}55`,
                }}
              >
                <span className="text-xl">🎉</span>
                <div>
                  <p className="text-sm font-bold text-white">You&apos;re in! Welcome to {brand.name}.</p>
                  <p className="text-xs mt-0.5 opacity-80" style={{ color: design.primary }}>
                    Check your inbox for your 15% off code.
                  </p>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="mb-6">
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-3">
                  {footer.newsletterEyebrow}
                </p>
                <div className="flex gap-2">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="your@email.com"
                    className="flex-1 min-w-0 px-4 py-2.5 rounded-full bg-gray-800 border border-gray-700 text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:border-transparent transition-all"
                    style={{ boxShadow: `0 0 0 0px transparent` }}
                    onFocus={(e) => {
                      e.target.style.boxShadow = `0 0 0 2px ${design.primary}`;
                    }}
                    onBlur={(e) => {
                      e.target.style.boxShadow = "none";
                    }}
                  />
                  <button
                    type="submit"
                    className="hover:brightness-110 active:scale-95 text-white font-bold px-5 py-2.5 rounded-full text-sm transition-all duration-150 shrink-0"
                    style={{ backgroundColor: design.primary }}
                  >
                    Join
                  </button>
                </div>
                <p className="text-xs text-gray-600 mt-2 pl-1">No spam. Unsubscribe anytime.</p>
              </form>
            )}

            {/* ✅ SVG Social Icons — replaced emoji */}
            <div className="flex items-center gap-2">
              {socialIcons.map((s) => (
                <a
                  key={s.label}
                  href="#"
                  aria-label={s.label}
                  className="w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-200 text-gray-400 hover:text-white"
                  style={{ backgroundColor: "#1f2937" }}
                  onMouseEnter={(e) => {
                    (e.currentTarget as HTMLAnchorElement).style.backgroundColor = design.primary;
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLAnchorElement).style.backgroundColor = "#1f2937";
                  }}
                >
                  {s.svg}
                </a>
              ))}
            </div>
          </div>

          {footerColumns.map((col) => (
            <div key={col.title}>
              <h4 className="text-white font-bold text-xs uppercase tracking-widest mb-5">{col.title}</h4>
              <ul className="flex flex-col gap-3">
                {col.links.map((link, idx) => {
                  const label = typeof link === "string" ? link : link.label;
                  const href = typeof link === "string" ? "#" : link.href;
                  const isAdmin = typeof link === "string" ? false : link.isAdmin;
                  return (
                    <li key={`${col.title}-${label}-${idx}`}>
                      <a
                        href={href}
                        className={`text-sm transition-colors duration-150 flex items-center gap-1.5 ${
                          isAdmin ? "font-semibold" : "text-gray-400 hover:text-pink-300"
                        }`}
                        style={isAdmin ? { color: design.primary } : undefined}
                      >
                        {isAdmin && <span className="text-xs">🔐</span>}
                        {label}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <div className="border-t border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-gray-500 text-center sm:text-left">
            © {new Date().getFullYear()} {brand.name} {brand.tagline}. All rights reserved. {footer.copyrightLine}
          </p>
          <div className="flex items-center gap-5 flex-wrap justify-center">
            {["Privacy Policy", "Terms of Service", "Cookie Policy"].map((label) => (
              <a key={label} href="#" className="text-xs text-gray-500 hover:text-pink-400 transition-colors">
                {label}
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
// add product,add cutomer i need popup 