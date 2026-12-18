"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSiteConfig } from "../site/SiteConfigProvider";

// ─── Search Bar Component ─────────────────────────────────────────────────────
function SearchBar({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  if (!open) return null;

  return (
    <div className="flex items-center gap-2 bg-pink-50 border border-pink-200 rounded-full px-4 h-9 w-64 transition-all duration-300">
      <svg
        className="w-4 h-4 text-pink-400 flex-shrink-0"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
        />
      </svg>
      <input
        ref={inputRef}
        type="text"
        placeholder="Search flowers..."
        className="bg-transparent text-sm text-gray-700 placeholder-pink-300 outline-none flex-1 min-w-0"
      />
      <button
        onClick={onClose}
        className="text-pink-300 hover:text-pink-500 transition-colors flex-shrink-0"
        aria-label="Close search"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>
  );
}

// ─── Main Navbar ──────────────────────────────────────────────────────────────
export default function Navbar() {
  const { config } = useSiteConfig();
  const { design, brand, announcement, navLinks } = config;
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [cartCount] = useState(3);
  const activePath = usePathname() || "/";

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close mobile menu on resize to desktop
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) setMobileOpen(false);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Close mobile menu when clicking outside
  useEffect(() => {
    if (!mobileOpen) return;
    const handler = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target.closest("#florenza-nav")) setMobileOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [mobileOpen]);

  // The admin area has its own navigation.
  if (activePath.startsWith("/admin")) return null;

  return (
    <header id="florenza-nav" className="w-full z-50 sticky top-0">
      {/* ── Announcement Bar ── */}
      <div
        className="text-white text-center text-xs font-semibold py-2 px-4 tracking-wide"
        style={{ backgroundColor: design.primary }}
      >
        {announcement}
      </div>

      {/* ── Main Nav ── */}
      <nav
        className={`bg-white transition-all duration-300 ${
          scrolled
            ? "shadow-md shadow-pink-100/70 border-b border-pink-100"
            : "border-b border-pink-50"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">

            {/* ── Logo ── */}
            <a href="/" className="flex items-center gap-2.5 shrink-0 group">
              <span className="text-3xl group-hover:scale-110 transition-transform duration-200 select-none">
                {brand.logoEmoji}
              </span>
              <div>
                <div
                  className="text-xl font-black leading-none tracking-tight"
                  style={{ color: design.primary }}
                >
                  {brand.name}
                </div>
                <div
                  className="text-[9px] font-bold tracking-[0.18em] uppercase leading-none mt-0.5 opacity-80"
                  style={{ color: design.primary }}
                >
                  {brand.tagline}
                </div>
              </div>
            </a>

            {/* ── Desktop Nav Links ── */}
            <nav className="hidden md:flex items-center gap-1">
              {navLinks.map((item) => {
                const active = activePath === item.href;
                return (
                  <Link
                    key={`${item.href}-${item.label}`}
                    href={item.href}
                    className={`relative px-4 py-2 text-sm font-medium transition-all duration-150 border-b-2 border-transparent ${
                      active ? "font-semibold" : "text-gray-600 hover:text-gray-900"
                    }`}
                    style={
                      active
                        ? { color: design.primary, borderBottomColor: design.primary }
                        : undefined
                    }
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            {/* ── Desktop Actions ── */}
            <div className="hidden md:flex items-center gap-1.5">
              {/* Cart */}
              <Link
                href="/cart"
                className="relative flex items-center gap-2 hover:brightness-110 active:scale-95 text-white pl-4 pr-4 h-9 rounded-full text-sm font-bold transition-all duration-150 ml-1"
                style={{ backgroundColor: design.primary }}
                aria-label={`Cart, ${cartCount} items`}
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
                <span>Cart</span>
                {cartCount > 0 && (
                  <span
                    className="flex items-center justify-center w-5 h-5 bg-white text-[11px] font-black rounded-full leading-none"
                    style={{ color: design.primary }}
                  >
                    {cartCount}
                  </span>
                )}
              </Link>
            </div>

            {/* ── Mobile Right ── */}
            <div className="flex md:hidden items-center gap-1.5">
              {/* Mobile Cart */}
              <Link
                href="/cart"
                className="relative flex items-center gap-1.5 hover:brightness-110 text-white px-3 h-9 rounded-full text-sm font-bold transition-all"
                style={{ backgroundColor: design.primary }}
                aria-label={`Cart, ${cartCount} items`}
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
                {cartCount > 0 && (
                  <span
                    className="flex items-center justify-center w-5 h-5 bg-white text-[11px] font-black rounded-full"
                    style={{ color: design.primary }}
                  >
                    {cartCount}
                  </span>
                )}
              </Link>

              {/* Hamburger */}
              <button
                onClick={() => setMobileOpen(!mobileOpen)}
                className="w-9 h-9 rounded-xl flex flex-col items-center justify-center gap-1.5 text-gray-600 hover:bg-pink-50 transition-all"
                aria-label="Toggle menu"
                aria-expanded={mobileOpen}
              >
                <span
                  className={`block w-5 h-0.5 bg-pink-500 rounded-full transition-all duration-300 ${
                    mobileOpen ? "rotate-45 translate-y-2" : ""
                  }`}
                />
                <span
                  className={`block w-5 h-0.5 bg-pink-500 rounded-full transition-all duration-300 ${
                    mobileOpen ? "opacity-0 scale-x-0" : ""
                  }`}
                />
                <span
                  className={`block w-5 h-0.5 bg-pink-500 rounded-full transition-all duration-300 ${
                    mobileOpen ? "-rotate-45 -translate-y-2" : ""
                  }`}
                />
              </button>
            </div>
          </div>
        </div>

        {/* ── Mobile Menu ── */}
        <div
          className={`md:hidden overflow-hidden transition-all duration-300 ease-in-out ${
            mobileOpen ? "max-h-[600px] opacity-100" : "max-h-0 opacity-0"
          }`}
        >
          <div className="border-t border-pink-100 bg-white px-4 pb-4 pt-2">

            {/* Mobile Nav Links */}
            <div className="divide-y divide-pink-50">
              {navLinks.map((item) => (
                <Link
                  key={`${item.href}-${item.label}`}
                  href={item.href}
                  onClick={()=>{setMobileOpen(false)}}
                  className={`block py-3 text-sm font-semibold transition-colors ${
                    activePath === item.href ? "" : "text-gray-700"
                  }`}
                  style={activePath === item.href ? { color: design.primary } : undefined}
                >
                  {item.label}
                  {activePath === item.href && (
                    <span
                      className="block mt-1 h-0.5 w-8 rounded-full"
                      style={{ backgroundColor: design.primary }}
                    />
                  )}
                </Link>
              ))}
            </div>

          </div>
        </div>
      </nav>
    </header>
  );
}
