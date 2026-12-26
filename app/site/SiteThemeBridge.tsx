"use client";

import { useEffect } from "react";
import { useSiteConfig } from "./SiteConfigProvider";

function buildLogoFavicon(logo: string, bg: string): { href: string; type: string } {
  const trimmed = logo.trim();
  if (/^(https?:\/\/|\/|data:image\/)/i.test(trimmed)) {
    return { href: trimmed, type: "" };
  }
  const safe = trimmed
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
  const fill = bg || "#f9eff3";
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><circle cx="32" cy="32" r="32" fill="${fill}"/><text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" font-size="38">${safe}</text></svg>`;
  return {
    href: `data:image/svg+xml,${encodeURIComponent(svg)}`,
    type: "image/svg+xml",
  };
}

export default function SiteThemeBridge() {
  const { config } = useSiteConfig();

  useEffect(() => {
    const { pageBackground, heroBlush, primary, accent } = config.design;
    if (pageBackground) document.body.style.backgroundColor = pageBackground;
    if (primary) document.documentElement.style.setProperty("--site-primary", primary);
    if (accent) document.documentElement.style.setProperty("--site-accent", accent);
    if (heroBlush) document.documentElement.style.setProperty("--site-hero-blush", heroBlush);
  }, [config.design]);

  useEffect(() => {
    const logo = config.brand.favicon || config.brand.logoImage || config.brand.logoEmoji;
    if (!logo) return;

    const { href, type } = buildLogoFavicon(logo, config.design.heroBlush);

    // Update existing icon links in place instead of removing React-managed nodes in <head>
    const existing = document.querySelectorAll<HTMLLinkElement>(
      'link[rel="icon"], link[rel="shortcut icon"], link[rel="apple-touch-icon"]'
    );

    if (existing.length > 0) {
      existing.forEach((el) => {
        if (type && el.rel !== "apple-touch-icon") el.type = type;
        else if (!type) el.removeAttribute("type");
        el.href = href;
      });
      return;
    }

    for (const rel of ["icon", "shortcut icon", "apple-touch-icon"]) {
      const link = document.createElement("link");
      link.rel = rel;
      if (type && rel !== "apple-touch-icon") link.type = type;
      link.href = href;
      link.setAttribute("data-dynamic-favicon", "true");
      document.head.appendChild(link);
    }
  }, [config.brand.favicon, config.brand.logoImage, config.brand.logoEmoji, config.design.heroBlush]);

  return null;
}
