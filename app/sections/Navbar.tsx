"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import BrandLogo from "../components/BrandLogo";
import { BANNER_STYLES } from "../lib/bannerStyles";
import { useCart } from "../site/CartProvider";
import { useSiteConfig } from "../site/SiteConfigProvider";

export default function Navbar() {
  const { config } = useSiteConfig();
  const { totalCount: cartCount } = useCart();
  const { design, brand, announcement, navLinks } = config;
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const activePath = usePathname() || "/";

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 16);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) setMobileOpen(false);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const handler = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target.closest("#florenza-nav")) setMobileOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [mobileOpen]);

  if (activePath.startsWith("/srh-admin") || activePath.startsWith("/admin")) return null;

  return (
    <header id="florenza-nav" className="w-full z-50 sticky top-0">
      {/* Announcement strip */}
      {announcement && (
        <div
          className="text-white text-center text-[10.5px] sm:text-xs font-medium py-1.5 sm:py-2 px-4 sm:px-6 leading-snug tracking-[0.04em] sm:tracking-[0.06em]"
          style={{ backgroundColor: design.primary || "#db2777" }}
        >
          {announcement}
        </div>
      )}

      {/* Frosted luxury header */}
      <nav
        className={`transition-all duration-300 ${
          scrolled
            ? "bg-[#fcf9f8]/95 backdrop-blur-md border-b border-[#ebd7df] shadow-[0_8px_30px_-20px_rgba(105,36,67,0.22)]"
            : "bg-[#fcf9f8]/85 backdrop-blur-md border-b border-[#f1e4e9]"
        }`}
      >
        <div className={BANNER_STYLES.container}>
          <div className="flex items-center justify-between gap-2 sm:gap-4 min-h-[60px] py-1.5 sm:min-h-[82px] sm:py-2">
            {/* Brand wordmark */}
            <Link href="/" className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1 md:flex-initial group">
              {(brand.logoImage || brand.logoEmoji) && (
                <span
                  className="flex h-9 sm:h-16 w-auto max-w-[92px] sm:max-w-none shrink-0 items-center justify-center text-2xl sm:text-4xl transition-transform duration-300 group-hover:scale-105 select-none"
                >
                  <BrandLogo brand={brand} blend className="h-full w-auto max-w-full object-contain" />
                </span>
              )}
              <div className="leading-none min-w-0 overflow-hidden">
                <div
                  className="font-eb-garamond italic text-[clamp(14px,4vw,19px)] sm:text-[26px] font-medium tracking-tight leading-tight text-[#1c1b1b] whitespace-nowrap"
                >
                  {brand.name}
                </div>
                <div
                  className="font-dm-sans text-[clamp(5.5px,1.6vw,8px)] sm:text-[9px] font-semibold tracking-[0.02em] sm:tracking-[0.26em] leading-tight uppercase mt-0.5 sm:mt-1 break-words"
                  style={{ color: design.primary }}
                >
                  {brand.tagline}
                </div>
              </div>
            </Link>

            {/* Desktop navigation */}
            <div className="hidden md:flex items-center gap-8">
              {navLinks.map((item) => {
                const active = activePath === item.href;
                return (
                  <Link
                    key={`${item.href}-${item.label}`}
                    href={item.href}
                    className={`relative py-1.5 font-dm-sans text-[13px] tracking-[0.06em] uppercase transition-colors duration-200 ${
                      active
                        ? "font-semibold text-[#1c1b1b]"
                        : "font-medium text-[#5a3f47] hover:text-[#1c1b1b]"
                    }`}
                  >
                    {item.label}
                    <span
                      className={`absolute inset-x-0 -bottom-0.5 h-[1.5px] rounded-full transition-transform duration-300 origin-left ${
                        active ? "scale-x-100" : "scale-x-0"
                      }`}
                      style={{ backgroundColor: design.accent }}
                    />
                  </Link>
                );
              })}
            </div>

            {/* Desktop cart CTA */}
            <div className="hidden md:flex items-center gap-3">
              <Link
                href="/cart"
                className="relative inline-flex items-center gap-2.5 rounded-full text-white pl-4 pr-3 h-10 font-dm-sans text-[13px] font-semibold tracking-[0.03em] transition-all duration-300 hover:brightness-110 shadow-[0_10px_24px_-12px_rgba(185,0,100,0.45)]"
                style={{ backgroundColor: design.primary }}
                aria-label={`Cart, ${cartCount} items`}
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={1.75} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                </svg>
                <span>Cart</span>
                {cartCount > 0 && (
                  <span
                    className="flex items-center justify-center min-w-[22px] h-[22px] px-1.5 bg-white text-[11px] font-bold rounded-full leading-none"
                    style={{ color: design.primary }}
                  >
                    {cartCount}
                  </span>
                )}
              </Link>
            </div>

            {/* Mobile right controls */}
            <div className="flex md:hidden items-center gap-2 shrink-0">
              <Link
                href="/cart"
                className="inline-flex items-center gap-1.5 rounded-full text-white px-3 h-9 text-xs font-semibold"
                style={{ backgroundColor: design.primary }}
                aria-label={`Cart, ${cartCount} items`}
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={1.75} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                </svg>
                {cartCount > 0 && (
                  <span
                    className="flex items-center justify-center w-5 h-5 bg-white text-[10px] font-bold rounded-full"
                    style={{ color: design.primary }}
                  >
                    {cartCount}
                  </span>
                )}
              </Link>

              <button
                type="button"
                onClick={() => setMobileOpen(!mobileOpen)}
                className="w-9 h-9 rounded-full border border-[#ebd7df] bg-white flex flex-col items-center justify-center gap-1.5"
                aria-label="Toggle menu"
                aria-expanded={mobileOpen}
              >
                <span
                  className={`block w-4 h-[1.5px] bg-[#1c1b1b] rounded-full transition-all duration-300 ${
                    mobileOpen ? "rotate-45 translate-y-[3.75px]" : ""
                  }`}
                />
                <span
                  className={`block w-4 h-[1.5px] bg-[#1c1b1b] rounded-full transition-all duration-300 ${
                    mobileOpen ? "-rotate-45 -translate-y-[3.75px]" : ""
                  }`}
                />
              </button>
            </div>
          </div>
        </div>

        {/* Mobile menu */}
        <div
          className={`md:hidden overflow-hidden transition-all duration-300 ease-in-out ${
            mobileOpen ? "max-h-[480px] opacity-100" : "max-h-0 opacity-0"
          }`}
        >
          <div className="border-t border-[#ebd7df] bg-[#fcf9f8] px-4 sm:px-6 pb-5 pt-2 divide-y divide-[#f1e4e9]">
            {navLinks.map((item) => {
              const active = activePath === item.href;
              return (
                <Link
                  key={`${item.href}-${item.label}`}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`block py-3.5 font-dm-sans text-sm uppercase tracking-[0.08em] transition-colors ${
                    active ? "font-semibold text-[#b90064]" : "font-medium text-[#5a3f47]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
        </div>
      </nav>
    </header>
  );
}
