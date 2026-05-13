"use client";

import { useEffect } from "react";
import { useSiteConfig } from "./SiteConfigProvider";

export default function SiteThemeBridge() {
  const { config } = useSiteConfig();

  useEffect(() => {
    const { pageBackground, heroBlush, primary, accent } = config.design;
    document.body.style.backgroundColor = pageBackground;
    document.documentElement.style.setProperty("--site-primary", primary);
    document.documentElement.style.setProperty("--site-accent", accent);
    document.documentElement.style.setProperty("--site-hero-blush", heroBlush);
  }, [config.design]);

  return null;
}
