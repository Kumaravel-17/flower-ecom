"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { BANNER_STYLES } from "../lib/bannerStyles";
import { useSiteConfig } from "../site/SiteConfigProvider";

/* ─── useInView hook for scroll-triggered reveals ───────────────────────── */
function useInView(threshold = 0.15) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setVisible(true); obs.disconnect(); } },
      { threshold }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold]);
  return { ref, visible };
}

/* ─── Animated counter ───────────────────────────────────────────────────── */
function Counter({ end, suffix = "" }: { end: number; suffix?: string }) {
  const { ref, visible } = useInView(0.4);
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (!visible) return;
    let start: number | null = null;
    const dur = 1400;
    function step(ts: number) {
      if (!start) start = ts;
      const p = Math.min((ts - start) / dur, 1);
      const ease = 1 - Math.pow(1 - p, 3);
      setVal(Math.round(ease * end));
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }, [visible, end]);
  return <span ref={ref}>{val}{suffix}</span>;
}

/* ─── Reveal wrapper ─────────────────────────────────────────────────────── */
function Reveal({
  children,
  delay = 0,
  className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  const { ref, visible } = useInView();
  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(24px)",
        transition: `opacity 0.65s ease ${delay}ms, transform 0.65s ease ${delay}ms`,
      }}
    >
      {children}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   PAGE
══════════════════════════════════════════════════════════════════════════════ */
export default function AboutPage() {
  const { config } = useSiteConfig();
  const [subscribed, setSubscribed] = useState(false);
  const [email, setEmail] = useState("");
  const [heroLoaded, setHeroLoaded] = useState(false);

  function handleSubscribe() {
    if (email.includes("@")) {
      setSubscribed(true);
      setEmail("");
    }
  }

  const { about } = config;

  return (
    <div className="bg-[var(--surface)] overflow-x-hidden">

      {/* ── HERO ─────────────────────────────────────────────────────────── */}
      <section className="relative min-h-[80vh] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          {about.heroImage && (
            <Image
              src={about.heroImage}
              alt={about.heroTitle || "About hero"}
              fill
              priority
              sizes="100vw"
              className={[
                "object-cover transition-transform duration-[14000ms] ease-in-out",
                heroLoaded ? "scale-110" : "scale-100",
              ].join(" ")}
              onLoad={() => setHeroLoaded(true)}
            />
          )}
          <div
            className="absolute inset-0"
            style={{ background: BANNER_STYLES.overlayCenter }}
            aria-hidden
          />
        </div>

        <div
          className="relative z-10 text-center px-6 sm:px-10 max-w-3xl mx-auto py-12 sm:py-16 space-y-5 rounded-3xl bg-[#fcf9f8]/50 backdrop-blur-[2px]"
          style={{ animation: "fadeUp 0.9s ease both" }}
        >
          {about.heroEyebrow && (
            <span
              className={`${BANNER_STYLES.eyebrow} bg-white/85`}
              style={{ animation: "fadeUp 0.9s 0.15s ease both", opacity: 0 }}
            >
              {about.heroEyebrow}
            </span>
          )}

          {about.heroTitle && (
            <h1
              className={BANNER_STYLES.title}
              style={{ animation: "fadeUp 0.9s 0.25s ease both", opacity: 0 }}
            >
              {about.heroTitle}
            </h1>
          )}

          {about.heroSubtitle && (
            <p
              className={BANNER_STYLES.description}
              style={{ animation: "fadeUp 0.9s 0.4s ease both", opacity: 0 }}
            >
              {about.heroSubtitle}
            </p>
          )}
        </div>

        <div
          className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10"
          style={{ animation: "bounce 2s ease infinite" }}
          aria-hidden
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <path d="M6 9l6 6 6-6" stroke="#1c1b1b" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </section>

      {/* ── STATS ────────────────────────────────────────────────────────── */}
      {about.stats.length > 0 && (
        <section className="py-12 bg-white border-b border-[#efe2e8]">
          <div className="max-w-5xl mx-auto px-6">
            <div className="grid grid-cols-3 gap-6 text-center divide-x divide-[#f0e2e8]">
              {about.stats.map((s) => (
                <div key={s.label} className="px-2">
                  <p className="font-eb-garamond italic text-4xl md:text-5xl text-[#b90064] mb-1.5">
                    <Counter end={s.end} suffix={s.suffix} />
                  </p>
                  <p className="font-dm-sans text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8e6f77]">
                    {s.label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── MISSION & VISION ─────────────────────────────────────────────── */}
      {(about.missionTitleBefore || about.missionP1 || about.missionImage) && (
        <section className="py-20 md:py-28 bg-[#fcf9f8] relative overflow-hidden">
          <div className="max-w-5xl mx-auto px-6">
            <div className="grid md:grid-cols-12 gap-12 md:gap-16 items-center">
              <Reveal className="md:col-span-5 relative">
                <div className="rounded-t-[180px] rounded-b-2xl border border-[#e8d5dd] bg-white p-2.5">
                  <div className="aspect-[3/4] rounded-t-[170px] rounded-b-xl overflow-hidden relative bg-[#f8eff3]">
                    {about.missionImage && (
                      <Image
                        src={about.missionImage}
                        alt={about.missionTitleBefore || "Mission"}
                        fill
                        sizes="(max-width: 768px) 100vw, 40vw"
                        className="object-cover transition-transform duration-1000 hover:scale-105"
                      />
                    )}
                  </div>
                </div>
                {(about.missionBadgeTitle || about.missionBadgeSubtitle) && (
                  <div className="hidden sm:flex absolute -bottom-4 -right-4 bg-[#181115] text-white rounded-2xl px-5 py-3.5 ambient-shadow flex-col items-start">
                    <span className="font-eb-garamond italic text-lg leading-none">{about.missionBadgeTitle}</span>
                    <span className="font-dm-sans text-[10px] uppercase tracking-[0.18em] text-white/65 mt-1">{about.missionBadgeSubtitle}</span>
                  </div>
                )}
              </Reveal>

              <Reveal delay={150} className="md:col-span-7 space-y-6">
                {about.missionEyebrow && (
                  <span className={BANNER_STYLES.sectionEyebrow}>{about.missionEyebrow}</span>
                )}
                <h2 className="font-eb-garamond text-4xl sm:text-5xl md:text-[54px] text-[#1c1b1b] leading-[1.1] tracking-tight">
                  {about.missionTitleBefore}{" "}
                  {about.missionTitleItalic && (
                    <span className="italic text-[#b90064]">{about.missionTitleItalic}</span>
                  )}{" "}
                  {about.missionTitleAfter}
                </h2>
                <div className="space-y-4 font-dm-sans text-[#5a3f47] text-[16px] leading-[28px]">
                  {about.missionP1 && <p>{about.missionP1}</p>}
                  {about.missionP2 && <p>{about.missionP2}</p>}
                </div>
                {about.missionSignature && (
                  <div className="pt-4 flex items-center gap-4">
                    <div className="w-12 h-px bg-[#d9bcc8]" />
                    <span className="font-eb-garamond italic text-[#8e6f77] text-xl">{about.missionSignature}</span>
                  </div>
                )}
              </Reveal>
            </div>
          </div>
        </section>
      )}

      {/* ── OUR ROOTS ────────────────────────────────────────────────────── */}
      {(about.rootsTitle || about.rootsP1 || about.rootsImage) && (
        <section className="py-20 md:py-28 bg-white border-y border-[#f0e2e8]">
          <div className="max-w-5xl mx-auto px-6">
            <div className="grid md:grid-cols-2 gap-14 md:gap-20 items-center">

              <Reveal className="order-2 md:order-1 space-y-5">
                {about.rootsEyebrow && (
                  <span className={BANNER_STYLES.sectionEyebrow}>{about.rootsEyebrow}</span>
                )}
                {about.rootsTitle && (
                  <h2 className={`${BANNER_STYLES.sectionTitle} mb-4`}>{about.rootsTitle}</h2>
                )}
                <div className="space-y-5 font-dm-sans text-[#5a3f47] text-[15px] leading-[27px]">
                  {about.rootsP1 && (
                    <p className="first-letter:text-5xl first-letter:font-eb-garamond first-letter:italic first-letter:text-[#b90064] first-letter:float-left first-letter:mr-3 first-letter:leading-none">{about.rootsP1}</p>
                  )}
                  {about.rootsP2 && <p>{about.rootsP2}</p>}
                </div>
                {about.rootsHighlights.length > 0 && (
                  <div className="pt-8 mt-8 border-t border-[#efe2e8] grid grid-cols-2 gap-8">
                    {about.rootsHighlights.map((h, i) => (
                      <div key={`${h.label}-${i}`}>
                        <h4 className="font-eb-garamond italic text-3xl text-[#1c1b1b] mb-1">{h.value}</h4>
                        <p className="font-dm-sans text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8e6f77]">{h.label}</p>
                      </div>
                    ))}
                  </div>
                )}
              </Reveal>

              <Reveal delay={120} className="order-1 md:order-2">
                <div className="relative group">
                  <div className="rounded-2xl border border-[#e8d5dd] bg-[#fcf9f8] p-3">
                    <div className="aspect-[4/5] rounded-xl overflow-hidden relative bg-[#f8eff3]">
                      {about.rootsImage && (
                        <Image
                          src={about.rootsImage}
                          alt={about.rootsTitle || "Workspace"}
                          fill
                          sizes="(max-width: 768px) 100vw, 50vw"
                          className="object-cover transition-transform duration-1000 group-hover:scale-105"
                        />
                      )}
                    </div>
                  </div>
                </div>
              </Reveal>

            </div>
          </div>
        </section>
      )}

      {/* ── VALUES ───────────────────────────────────────────────────────── */}
      {(about.values.length > 0 || about.farmTitle) && (
        <section className="py-20 md:py-24 bg-[#f8eff3]">
          <div className="max-w-5xl mx-auto px-6">

            {(about.valuesEyebrow || about.valuesTitle) && (
              <Reveal className="text-center mb-14 space-y-2.5">
                {about.valuesEyebrow && (
                  <span className={BANNER_STYLES.sectionEyebrow}>{about.valuesEyebrow}</span>
                )}
                {about.valuesTitle && (
                  <h2 className={BANNER_STYLES.sectionTitle}>{about.valuesTitle}</h2>
                )}
              </Reveal>
            )}

            {about.values.length > 0 && (
              <div className="grid md:grid-cols-3 gap-6">
                {about.values.map((v, i) => (
                  <Reveal key={`${v.title}-${i}`} delay={i * 100}>
                    <div className="bg-white rounded-2xl p-8 h-full border border-[#eedde4] transition-all duration-300 hover:-translate-y-1 hover:border-[#dfb8c8] hover:shadow-[0_18px_40px_-24px_rgba(105,36,67,0.2)]">
                      <div className="w-12 h-12 rounded-full bg-[#f9eff3] border border-[#f0e0e7] flex items-center justify-center text-xl mb-5" aria-hidden>
                        {v.icon}
                      </div>
                      <h3 className="font-eb-garamond text-2xl font-medium text-[#1c1b1b] mb-3">{v.title}</h3>
                      <p className="font-dm-sans text-[#5a3f47] text-sm leading-relaxed">{v.text}</p>
                    </div>
                  </Reveal>
                ))}
              </div>
            )}

            {about.farmTitle && (
              <Reveal delay={150} className="mt-8">
                <div className="bg-[#181115] rounded-2xl p-8 sm:p-10 flex flex-col sm:flex-row gap-7 items-center border border-white/10 ambient-shadow">
                  {about.farmImage && (
                    <div className="w-20 h-20 shrink-0 rounded-full overflow-hidden border-2 border-[#f48bb6]/50 relative">
                      <Image
                        src={about.farmImage}
                        alt={about.farmTitle}
                        fill
                        sizes="80px"
                        className="object-cover"
                      />
                    </div>
                  )}
                  <div className="text-center sm:text-left">
                    {about.farmEyebrow && (
                      <p className="font-dm-sans text-[10px] font-semibold uppercase tracking-[0.22em] text-[#f48bb6] mb-1.5">
                        {about.farmEyebrow}
                      </p>
                    )}
                    <h3 className="font-eb-garamond italic text-3xl text-white mb-2">{about.farmTitle}</h3>
                    {about.farmDescription && (
                      <p className="font-dm-sans text-[#d9c7cf] text-sm leading-relaxed max-w-lg">
                        {about.farmDescription}
                      </p>
                    )}
                  </div>
                </div>
              </Reveal>
            )}

          </div>
        </section>
      )}

      {/* ── TEAM ─────────────────────────────────────────────────────────── */}
      {about.team.length > 0 && (
        <section className="py-20 md:py-24 bg-[#fcf9f8]">
          <div className="max-w-5xl mx-auto px-6">

            {(about.teamEyebrow || about.teamTitle) && (
              <Reveal className="text-center mb-14 space-y-2.5">
                {about.teamEyebrow && (
                  <span className={BANNER_STYLES.sectionEyebrow}>{about.teamEyebrow}</span>
                )}
                {about.teamTitle && (
                  <h2 className={BANNER_STYLES.sectionTitle}>{about.teamTitle}</h2>
                )}
              </Reveal>
            )}

            <div className="grid md:grid-cols-3 gap-8">
              {about.team.map((person, i) => (
                <Reveal key={`${person.name}-${i}`} delay={i * 100}>
                  <article className="group flex flex-col items-center text-center">
                    <div className="w-full rounded-t-[160px] rounded-b-2xl border border-[#e8d5dd] bg-white p-2.5 transition-all duration-500 group-hover:border-[#d9adc0] group-hover:shadow-[0_24px_48px_-24px_rgba(105,36,67,0.24)]">
                      <div className="relative aspect-[4/5] w-full overflow-hidden rounded-t-[150px] rounded-b-xl bg-[#f8eff3]">
                        {person.img && (
                          <Image
                            src={person.img}
                            alt={person.alt || person.name}
                            fill
                            sizes="(max-width: 768px) 100vw, 33vw"
                            className="object-cover object-top transition-transform duration-700 group-hover:scale-105"
                          />
                        )}
                      </div>
                    </div>

                    <div className="pt-6 px-3 max-w-[260px]">
                      <p className="font-dm-sans text-[10px] font-semibold uppercase tracking-[0.2em] text-[#b90064] mb-1.5">
                        {person.role}
                      </p>
                      <h4 className="font-eb-garamond text-[24px] leading-[30px] font-medium text-[#1c1b1b]">
                        {person.name}
                      </h4>
                      <span className="mx-auto my-3 block h-px w-8 bg-[#e5cfd8]" aria-hidden />
                      <p className="font-eb-garamond italic text-[15px] leading-[22px] text-[#5a3f47]">
                        &ldquo;{person.quote}&rdquo;
                      </p>
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── CTA / NEWSLETTER ─────────────────────────────────────────────── */}
      {(about.ctaTitle || about.ctaDescription) && (
        <section className="py-20 bg-[#f8eff3] border-t border-[#eedde4]">
          <div className="max-w-2xl mx-auto px-6">
            <Reveal>
              <div className="bg-white/85 backdrop-blur-sm rounded-3xl p-10 md:p-14 border border-[#eedde4] text-center ambient-shadow">
                {about.ctaEyebrow && (
                  <span className={`${BANNER_STYLES.sectionEyebrow} mb-3`}>
                    {about.ctaEyebrow}
                  </span>
                )}
                {about.ctaTitle && (
                  <h2 className={`${BANNER_STYLES.sectionTitle} mb-3`}>{about.ctaTitle}</h2>
                )}
                {about.ctaDescription && (
                  <p className="font-dm-sans text-[#5a3f47] text-sm leading-relaxed mb-8 max-w-sm mx-auto">
                    {about.ctaDescription}
                  </p>
                )}

                {subscribed ? (
                  <div
                    className="flex items-center justify-center gap-2 text-emerald-700 font-medium"
                    style={{ animation: "fadeUp 0.5s ease" }}
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                      <path d="M5 13l4 4L19 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    {about.ctaSuccessMessage}
                  </div>
                ) : (
                  <div className="flex flex-col sm:flex-row gap-3 justify-center">
                    <input
                      type="email"
                      placeholder="Your email address"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && handleSubscribe()}
                      className="flex-1 rounded-full border border-[#e5cfd8] bg-white px-5 py-3 text-sm focus:outline-none focus:border-[#b90064] text-[#1c1b1b] placeholder:text-[#9b848b]"
                    />
                    <button
                      type="button"
                      onClick={handleSubscribe}
                      className="rounded-full bg-[var(--site-primary,#db2777)] text-white text-sm font-semibold px-8 py-3 hover:brightness-110 active:scale-[0.97] transition-all duration-200"
                    >
                      {about.ctaButtonLabel}
                    </button>
                  </div>
                )}
              </div>
            </Reveal>
          </div>
        </section>
      )}

      {/* ── KEYFRAMES ────────────────────────────────────────────────────── */}
      <style jsx global>{`
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(20px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes bounce {
          0%, 100% { transform: translateX(-50%) translateY(0); }
          50%       { transform: translateX(-50%) translateY(6px); }
        }
      `}</style>

    </div>
  );
}
