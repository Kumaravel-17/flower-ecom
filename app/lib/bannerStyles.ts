/**
 * Shared typography, color, and button system based on the Shop banner.
 * Edit this file to keep fonts, sizes, and colors consistent across the whole app.
 */
export const BANNER_STYLES = {
  container: "w-full max-w-[1280px] mx-auto px-4 sm:px-6",
  /** Soft light overlay used over banner photos so #1c1b1b / #5a3f47 stay crisp */
  overlay:
    "linear-gradient(to right, rgba(252, 249, 248, 0.94) 10%, rgba(252, 249, 248, 0.68) 52%, rgba(252, 249, 248, 0.25) 100%)",
  overlayCenter:
    "radial-gradient(ellipse at center, rgba(252, 249, 248, 0.72) 0%, rgba(252, 249, 248, 0.32) 48%, rgba(252, 249, 248, 0.06) 100%)",
  eyebrow:
    "inline-block rounded-full px-3.5 py-1.5 font-dm-sans text-[11px] sm:text-[12px] leading-[16px] font-semibold tracking-[0.14em] uppercase text-[var(--site-accent,#e6007e)] bg-white/85 border border-[#e6007e24]",
  title:
    "font-eb-garamond italic text-[32px] leading-[38px] sm:text-[48px] sm:leading-[56px] lg:text-[60px] lg:leading-[68px] tracking-tight text-[#1c1b1b]",
  sectionEyebrow:
    "inline-block font-dm-sans text-[11px] sm:text-[12px] leading-[16px] font-semibold tracking-[0.18em] uppercase text-[var(--site-accent,#e6007e)]",
  sectionTitle:
    "font-eb-garamond italic text-[28px] leading-[34px] sm:text-[38px] sm:leading-[44px] lg:text-[42px] lg:leading-[48px] tracking-tight text-[#1c1b1b]",
  cardTitle:
    "font-eb-garamond text-[20px] leading-[26px] sm:text-[22px] sm:leading-[28px] font-medium text-[#1c1b1b]",
  description:
    "font-dm-sans text-[15px] leading-[24px] sm:text-[17px] sm:leading-[27px] text-[#5a3f47]",
  cardDescription:
    "font-dm-sans text-[14px] leading-[22px] sm:text-[15px] sm:leading-[24px] text-[#5a3f47]",
  buttonGroup: "flex flex-wrap gap-3 sm:gap-3.5",
  buttonPrimary:
    "btn-sheen inline-flex items-center justify-center rounded-full px-7 py-3 font-dm-sans text-[14px] sm:text-[15px] leading-[22px] font-semibold tracking-[0.02em] text-white bg-[var(--site-primary,#db2777)] shadow-[0_14px_30px_-10px_rgba(219,39,119,0.35)] transition-all duration-300 hover:-translate-y-0.5 hover:brightness-110 active:scale-[0.98]",
  buttonSecondary:
    "inline-flex items-center justify-center rounded-full border border-[var(--site-primary,#db2777)] bg-white/70 backdrop-blur-sm px-7 py-3 font-dm-sans text-[14px] sm:text-[15px] leading-[22px] font-semibold tracking-[0.02em] text-[var(--site-primary,#db2777)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#f9eff3] active:scale-[0.98]",
} as const;
