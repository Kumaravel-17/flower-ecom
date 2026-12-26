"use client";

import Link from "next/link";
import { useRef, type CSSProperties, type PointerEvent } from "react";
import { BANNER_STYLES } from "../lib/bannerStyles";
import { useSiteConfig } from "../site/SiteConfigProvider";

// Fixed values (not Math.random) so server and client render the same markup.
// left %, size px, fall seconds, delay seconds, sideways drift px, blur px
const PETALS = [
  [4, 22, 14, -2, 90, 0], [12, 12, 19, -11, -60, 1.5], [23, 16, 16, -7, 70, 0.5],
  [37, 10, 22, -15, -40, 2], [49, 18, 15, -4, 110, 0], [58, 11, 20, -18, -80, 1.5],
  [66, 26, 13, -9, 60, 0], [74, 14, 18, -1, -90, 0.8], [83, 20, 17, -13, 50, 0],
  [91, 12, 21, -6, -70, 1.8], [96, 32, 12, -10, -120, 3], [30, 30, 13, -12, 100, 3],
];

// left %, top %, delay seconds
const SPARKS = [[8, 18, 0], [28, 72, 1.4], [46, 12, 2.6], [55, 80, 0.8], [70, 22, 3.2], [88, 58, 1.9], [94, 14, 2.2]];

const BACKGROUND_CSS = `
.hb-aurora {
  position: absolute; inset: -25%;
  background:
    radial-gradient(circle at 20% 30%, rgba(246,190,214,.55), transparent 32%),
    radial-gradient(circle at 75% 65%, rgba(255,214,190,.45), transparent 30%),
    radial-gradient(circle at 60% 15%, rgba(222,196,240,.40), transparent 28%);
  animation: hb-aurora 16s ease-in-out infinite alternate;
}
.hb-beam {
  position: absolute; top: -30%; left: 0; width: 18%; height: 160%;
  background: linear-gradient(90deg, transparent, rgba(255,255,255,.85), transparent);
  filter: blur(14px);
  animation: hb-beam 7s ease-in-out infinite;
}
.hb-spark {
  position: absolute; width: 6px; height: 6px; border-radius: 50%;
  background: #fff; box-shadow: 0 0 12px 4px rgba(232,150,185,.7);
  animation: hb-twinkle 4s ease-in-out infinite;
}
/* "translate" stacks with existing transform animations instead of replacing them */
.hb-par {
  translate: calc(var(--mx, 0) * var(--d)) calc(var(--my, 0) * var(--d));
  transition: translate .6s cubic-bezier(.2,.7,.2,1);
}
.hb-fall { position: absolute; top: 0; height: 100%; animation: hb-fall linear infinite; }
.hb-petal {
  display: block;
  border-radius: 80% 10% 75% 15% / 80% 15% 75% 10%;
  background:
    radial-gradient(ellipse at 30% 25%, rgba(255,255,255,.85), transparent 45%),
    linear-gradient(135deg, #fbdce8 0%, #efa9c3 55%, #d9789d 100%);
  box-shadow: inset -2px -3px 6px rgba(150,40,85,.25);
  animation: hb-tumble linear infinite;
}
/* Shine sweep for buttons, photo and cards */
.hb-shine { overflow: hidden; }
.hb-shine::after {
  content: ""; position: absolute; z-index: 1; pointer-events: none;
  top: 0; bottom: 0; left: -75%; width: 45%;
  background: linear-gradient(90deg, transparent, rgba(255,255,255,var(--shine, .55)), transparent);
  transform: skewX(-20deg);
  animation: hb-shine 4s ease-in-out var(--shine-delay, 0s) infinite;
}
.hb-shine:hover::after { animation-duration: 1.4s; animation-delay: 0s; }
.hb-shine-text {
  background: linear-gradient(100deg, var(--accent) 40%, #ffc4dc 50%, var(--accent) 60%);
  background-size: 250% 100%;
  -webkit-background-clip: text; background-clip: text; color: transparent;
  animation: hb-shine-text 4s linear infinite;
}
@keyframes hb-shine { 0%, 45% { left: -75%; } 85%, 100% { left: 140%; } }
@keyframes hb-shine-text { from { background-position: 100% 0; } to { background-position: -66% 0; } }
@keyframes hb-aurora {
  0%   { transform: translate3d(-5%, -3%, 0) rotate(0deg) scale(1); }
  100% { transform: translate3d(6%, 4%, 0) rotate(14deg) scale(1.12); }
}
@keyframes hb-beam {
  0%, 15%   { transform: translateX(-150%) rotate(18deg); }
  75%, 100% { transform: translateX(700%) rotate(18deg); }
}
@keyframes hb-twinkle {
  0%, 100% { opacity: 0; transform: translateY(10px) scale(.4); }
  50%      { opacity: 1; transform: translateY(-14px) scale(1); }
}
@keyframes hb-fall {
  0%   { transform: translate3d(0, -8%, 0); opacity: 0; }
  10%  { opacity: .95; }
  50%  { transform: translate3d(calc(var(--drift) * .8), 48%, 0); }
  85%  { opacity: .9; }
  100% { transform: translate3d(var(--drift), 102%, 0); opacity: 0; }
}
@keyframes hb-tumble {
  from { transform: rotate3d(1, .6, .3, 0deg); }
  to   { transform: rotate3d(1, .6, .3, 360deg); }
}
@media (prefers-reduced-motion: reduce) {
  .hb-aurora { animation: none; }
  .hb-beam, .hb-spark, .hb-fall { display: none; }
  .hb-par { translate: none; transition: none; }
  .hb-shine::after { display: none; }
  .hb-shine-text { animation: none; }
}
`;

export default function HeroBanner() {
  const { config } = useSiteConfig();
  const { homeHero: h, design } = config;
  const sectionRef = useRef<HTMLElement>(null);

  // Shifts background layers with the mouse, without React re-renders.
  const handlePointerMove = (e: PointerEvent<HTMLElement>) => {
    const el = sectionRef.current;
    if (!el || e.pointerType !== "mouse") return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${(e.clientX - r.left) / r.width - 0.5}`);
    el.style.setProperty("--my", `${(e.clientY - r.top) / r.height - 0.5}`);
  };

  const handlePointerLeave = () => {
    ["--mx", "--my"].forEach((v) => sectionRef.current?.style.removeProperty(v));
  };

  return (
    <section
      ref={sectionRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative overflow-hidden py-10 sm:py-20 lg:py-24"
      style={{
        background: `radial-gradient(ellipse at 78% 35%, #f6dce7 0%, ${design.heroBlush} 42%, #fcf9f8 100%)`,
      }}
    >
      <style dangerouslySetInnerHTML={{ __html: BACKGROUND_CSS }} />

      {/* Moving colour, light sweep and sparkles */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
        <div className="hb-aurora" />
        <div className="hb-beam" />
        {SPARKS.map(([left, top, delay], i) => (
          <span
            key={i}
            className="hb-spark hb-par"
            style={{ left: `${left}%`, top: `${top}%`, animationDelay: `${delay}s`, "--d": `${20 + i * 8}px` } as CSSProperties}
          />
        ))}
      </div>

      {/* Falling petals */}
      <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden" aria-hidden>
        {PETALS.map(([left, size, duration, delay, drift, blur], i) => (
          <div
            key={i}
            className="hb-fall"
            style={{
              left: `${left}%`,
              animationDuration: `${duration}s`,
              animationDelay: `${delay}s`,
              filter: blur ? `blur(${blur}px)` : undefined,
              "--drift": `${drift}px`,
            } as CSSProperties}
          >
            <span
              className="hb-petal"
              style={{ width: size, height: size * 1.2, animationDuration: `${duration / 3}s`, animationDelay: `${delay}s` }}
            />
          </div>
        ))}
      </div>

      {/* Animated decorative background elements */}
      <div
        style={{ "--d": "60px" } as CSSProperties}
        className="hb-par drift-slow pointer-events-none absolute -left-24 bottom-0 h-[340px] w-[340px] rounded-full bg-[#f7d8e5]/40 blur-3xl"
        aria-hidden
      />
      <div
        className="hb-par drift-slow pointer-events-none absolute right-[15%] bottom-[-60px] h-[260px] w-[260px] rounded-full bg-[#f9e1eb]/50 blur-3xl"
        style={{ animationDelay: "-6s", "--d": "-70px" } as CSSProperties}
        aria-hidden
      />

      <div className={`${BANNER_STYLES.container} relative z-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center`}>
        {/* Copy column with staggered entrance */}
        <div className="lg:col-span-6 space-y-6">
          <div
            className={`${BANNER_STYLES.eyebrow} hero-enter`}
            style={{ backgroundColor: `${design.accent}14`, color: design.accent, animationDelay: "60ms" }}
          >
            {h.tagline}
          </div>

          <h1 className={`${BANNER_STYLES.title} hero-enter`} style={{ animationDelay: "160ms" }}>
            {h.headingLinePrefix}{" "}
            <span className="font-light">{h.headingItalicWord}</span>{" "}
            {h.headingLineMid}{" "}
            <span className="hb-shine-text" style={{ "--accent": design.accent } as CSSProperties}>{h.headingHighlightWord}</span>
          </h1>

          <p className={`${BANNER_STYLES.description} hero-enter max-w-lg`} style={{ animationDelay: "280ms" }}>
            {h.subheading}
          </p>

          <div className={`${BANNER_STYLES.buttonGroup} hero-enter pt-3`} style={{ animationDelay: "380ms" }}>
            <Link
              href="/shop"
              className={`${BANNER_STYLES.buttonPrimary} hb-shine relative`}
              style={{ backgroundColor: design.primary }}
            >
              {h.cta} <span className="ml-2 transition-transform duration-300 group-hover:translate-x-1">→</span>
            </Link>
            <Link
              href="/about"
              className={`${BANNER_STYLES.buttonSecondary} hb-shine relative`}
              style={{ borderColor: `${design.primary}80`, color: design.primary, "--shine": 0.9, "--shine-delay": ".3s" } as CSSProperties}
            >
              {h.ctaSecondary}
            </Link>
          </div>

          <div
            className="hero-enter flex flex-wrap gap-x-7 gap-y-3 pt-8 border-t border-[#e5cfd8]"
            style={{ animationDelay: "480ms" }}
          >
            {[h.trust1, h.trust2, h.trust3].filter(Boolean).map((line) => (
              <div key={line} className="flex items-center gap-2 font-dm-sans text-[13px] font-medium text-[#5a3f47]">
                <span className="h-1.5 w-1.5 rounded-full animate-pulse" style={{ backgroundColor: design.accent }} />
                {line}
              </div>
            ))}
          </div>
        </div>

        {/* Editorial arch image column */}
        <div className="lg:col-span-6 relative flex justify-center items-center py-4 sm:py-6 lg:py-0 hero-enter-scale" style={{ animationDelay: "200ms" }}>
          <div className="relative w-full max-w-[340px] sm:max-w-[440px]">
            <div className="absolute -inset-2 sm:-inset-3 rounded-t-[240px] rounded-b-[28px] border border-[#e3c7d3]" aria-hidden />

            <div style={{ "--shine": 0.35, "--shine-delay": "1s" } as CSSProperties} className="hb-shine relative aspect-[4/5] w-full overflow-hidden rounded-t-[228px] rounded-b-[24px] bg-white ambient-shadow">
              {h.heroImage && (
                <img
                  className="ken-burns w-full h-full object-cover"
                  alt="Hero bouquet"
                  src={h.heroImage}
                />
              )}
            </div>

            {/* Counter-floating spotlight card */}
            <div style={{ "--shine": 0.9, "--shine-delay": "1.6s" } as CSSProperties} className="hb-shine floating-card absolute left-2 sm:-left-10 top-6 sm:top-12 bg-white/92 backdrop-blur-md border border-[#f0e2e8] rounded-2xl px-3 py-2.5 sm:px-4 sm:py-3 ambient-shadow flex items-center gap-2.5 sm:gap-3">
              <span
                className="flex h-8 w-8 sm:h-10 sm:w-10 items-center justify-center rounded-full text-base sm:text-lg"
                style={{ backgroundColor: `${design.accent}14` }}
              >
                🌸
              </span>
              <div className="leading-tight">
                <div className="font-dm-sans text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.1em] sm:tracking-[0.12em] text-[#8e6f77]">
                  {h.floatingSpotlightName}
                </div>
                <div className="font-eb-garamond text-base sm:text-xl font-medium text-[#1c1b1b]">
                  {h.floatingSpotlightPrice}
                </div>
              </div>
            </div>

            {/* Counter-floating delivery badge */}
            <div style={{ "--shine": 0.25, "--shine-delay": "2.2s" } as CSSProperties} className="hb-shine floating-card-alt absolute right-2 sm:-right-8 bottom-4 sm:bottom-8 bg-[#181115]/92 backdrop-blur-md text-white rounded-2xl px-4 py-2.5 sm:px-5 sm:py-3.5 ambient-shadow">
              <div className="font-eb-garamond italic text-base sm:text-lg leading-none">{h.freeDeliveryTitle}</div>
              <div className="font-dm-sans text-[9px] sm:text-[10px] tracking-[0.14em] sm:tracking-[0.18em] uppercase text-white/70 mt-1">
                {h.freeDeliverySubtitle} · {h.ratingLine}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}