"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useSiteConfig } from "../site/SiteConfigProvider";

/* ─── metadata export stays in a separate server file if needed ─────────── */
// export const metadata: Metadata = { ... }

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

/* ─── Team data ──────────────────────────────────────────────────────────── */
const team = [
  {
    name: "Elena Rossi",
    role: "Master florist",
    quote: "Every petal has a purpose and every arrangement a pulse.",
    img: "https://images.unsplash.com/photo-1594744803329-e58b31de8bf5?w=600&h=800&fit=crop&q=80",
    alt: "Elena Rossi portrait",
  },
  {
    name: "Julian Thorne",
    role: "Botanical architect",
    quote: "Flowers are the language of things that cannot be said in words.",
    img: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600&h=800&fit=crop&q=80",
    alt: "Julian Thorne portrait",
  },
  {
    name: "Maya Chen",
    role: "Creative director",
    quote: "Design is how we translate nature's chaos into the harmony of home.",
    img: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=600&h=800&fit=crop&q=80",
    alt: "Maya Chen portrait",
  },
];

/* ─── Values data ────────────────────────────────────────────────────────── */
const values = [
  {
    icon: "🌱",
    title: "Ethical sourcing",
    text: "We partner with growers who prioritise the earth as much as the bloom. Plastic-free packaging means your story leaves a lighter footprint.",
  },
  {
    icon: "✒️",
    title: "Artisanal design",
    text: "Every arrangement is hand-tied. Our designers approach each stem with a painterly eye — colour, movement, and mood.",
  },
  {
    icon: "🤝",
    title: "Connected community",
    text: "Workshops, local makers, and customers who treat flowers as part of life's vocabulary.",
  },
];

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
          <Image
            src={about.heroImage}
            alt="Hero"
            fill
            priority
            sizes="100vw"
            className={[
              "object-cover transition-transform duration-[14000ms] ease-in-out",
              heroLoaded ? "scale-110" : "scale-100",
            ].join(" ")}
            onLoad={() => setHeroLoaded(true)}
          />
          {/* dark veil */}
          <div className="absolute inset-0 bg-black/40" aria-hidden />
        </div>

        <div
          className="relative z-10 text-center px-6 max-w-3xl mx-auto py-28"
          style={{ animation: "fadeUp 0.9s ease both" }}
        >
          <span
            className="inline-block text-[11px] font-semibold uppercase tracking-[0.2em] text-white/70 mb-5"
            style={{ animation: "fadeUp 0.9s 0.15s ease both", opacity: 0 }}
          >
            Florenza Bloom Studio
          </span>

          <h1
            className="font-eb-garamond text-5xl sm:text-6xl md:text-7xl text-white leading-[1.1] mb-6"
            style={{ animation: "fadeUp 0.9s 0.25s ease both", opacity: 0 }}
          >
            {about.heroTitle}
          </h1>

          <p
            className="font-eb-garamond text-xl text-white/85 italic"
            style={{ animation: "fadeUp 0.9s 0.4s ease both", opacity: 0 }}
          >
            {about.heroSubtitle}
          </p>
        </div>

        {/* scroll cue */}
        <div
          className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10"
          style={{ animation: "bounce 2s ease infinite" }}
          aria-hidden
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <path d="M6 9l6 6 6-6" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </section>

      {/* ── STATS ────────────────────────────────────────────────────────── */}
      <section className="py-12 border-b border-pink-100">
        <div className="max-w-5xl mx-auto px-6">
          <div className="grid grid-cols-3 gap-6 text-center">
            {about.stats.map((s) => (
              <div key={s.label}>
                <p className="font-eb-garamond text-4xl md:text-5xl text-[#b90064] mb-1">
                  <Counter end={s.end} suffix={s.suffix} />
                </p>
                <p className="text-xs font-semibold uppercase tracking-widest text-gray-400">
                  {s.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── MISSION & VISION ─────────────────────────────────────────────── */}
      <section className="py-24 md:py-32 bg-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-pink-50/50 rounded-full blur-[120px] -z-10 translate-x-1/2 -translate-y-1/2" />

        <div className="max-w-5xl mx-auto px-6">
          <div className="grid md:grid-cols-12 gap-16 items-center">
            <Reveal className="md:col-span-5 relative">
              <div className="aspect-[3/4] rounded-[3rem] overflow-hidden shadow-2xl relative">
                <Image
                  src="https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=800&q=80"
                  alt="Floral detail"
                  fill
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-[#b90064]/10" />
              </div>
              {/* badge */}
              <div className="absolute -bottom-6 -right-6 w-32 h-32 bg-[#b90064] text-white rounded-full flex flex-col items-center justify-center text-center p-4 shadow-xl rotate-12">
                <span className="text-2xl mb-1">✨</span>
                <span className="text-[10px] font-black uppercase tracking-widest leading-tight">Artisan<br />Quality</span>
              </div>
            </Reveal>

            <Reveal delay={150} className="md:col-span-7">
              <span className="text-[11px] font-bold uppercase tracking-[0.3em] text-[#b90064] mb-6 block">Our Mission</span>
              <h2 className="font-eb-garamond text-5xl md:text-6xl text-gray-900 leading-[1.1] mb-8">
                To weave <span className="italic font-normal">nature&apos;s poetry</span> into your every day.
              </h2>
              <div className="space-y-6 text-gray-500 text-lg leading-relaxed">
                <p>
                  At Florenza, we believe that flowers are more than just decoration — they are a language of the heart, a silent communicator of our most profound emotions.
                </p>
                <p>
                  Our vision is to redefine the floral experience by blending traditional craftsmanship with contemporary botanical architecture, ensuring every arrangement is as unique as the story it represents.
                </p>
              </div>
              <div className="mt-12 flex items-center gap-6">
                <div className="w-16 h-[1px] bg-pink-200" />
                <span className="font-eb-garamond italic text-gray-400 text-xl">Elena Rossi, Founder</span>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ── OUR ROOTS ────────────────────────────────────────────────────── */}
      <section className="py-20 md:py-32 bg-[#fcf9f8]">
        <div className="max-w-5xl mx-auto px-6">
          <div className="grid md:grid-cols-2 gap-20 items-center">

            <Reveal className="order-2 md:order-1">
              <span className="text-[11px] font-bold uppercase tracking-[0.3em] text-[#b90064] block mb-4">
                Our Story
              </span>
              <h2 className="font-eb-garamond text-4xl md:text-5xl text-gray-900 mb-8 leading-tight">
                {about.rootsTitle}
              </h2>
              <div className="space-y-6 text-gray-500 text-base leading-relaxed">
                <p className="first-letter:text-5xl first-letter:font-eb-garamond first-letter:text-[#b90064] first-letter:float-left first-letter:mr-3 first-letter:mt-1">{about.rootsP1}</p>
                <p>{about.rootsP2}</p>
              </div>
              <div className="mt-10 pt-10 border-t border-pink-100 grid grid-cols-2 gap-8">
                <div>
                  <h4 className="font-eb-garamond text-2xl text-gray-900 mb-1">100%</h4>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Hand-Picked</p>
                </div>
                <div>
                  <h4 className="font-eb-garamond text-2xl text-gray-900 mb-1">24h</h4>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Fresh Guarantee</p>
                </div>
              </div>
            </Reveal>

            <Reveal delay={120} className="order-1 md:order-2">
              <div className="relative group">
                <div className="aspect-[4/5] rounded-[2rem] overflow-hidden relative z-10 shadow-2xl">
                  <Image
                    src={about.rootsImage}
                    alt="Workspace"
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-cover transition-transform duration-1000 group-hover:scale-110"
                  />
                </div>
                {/* floating accents */}
                <div className="absolute -top-10 -left-10 w-40 h-40 bg-pink-100/40 rounded-full blur-2xl -z-0" />
                <div className="absolute -bottom-10 -right-10 w-64 h-64 bg-pink-200/20 rounded-full blur-3xl -z-0" />
              </div>
            </Reveal>

          </div>
        </div>
      </section>

      {/* ── VALUES ───────────────────────────────────────────────────────── */}
      <section className="py-20 md:py-24 bg-pink-50/40">
        <div className="max-w-5xl mx-auto px-6">

          <Reveal className="text-center mb-14">
            <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#b90064] block mb-3">
              Our values
            </span>
            <h2 className="font-eb-garamond text-4xl md:text-5xl text-gray-900">
              The bloom system
            </h2>
          </Reveal>

          <div className="grid md:grid-cols-3 gap-6">
            {values.map((v, i) => (
              <Reveal key={v.title} delay={i * 100}>
                <div className="bg-white rounded-2xl p-7 h-full border border-pink-100/60 hover:-translate-y-1 transition-transform duration-300">
                  <span className="text-3xl block mb-5" aria-hidden>{v.icon}</span>
                  <h3 className="font-eb-garamond text-xl text-gray-900 mb-3">{v.title}</h3>
                  <p className="text-gray-500 text-sm leading-relaxed">{v.text}</p>
                </div>
              </Reveal>
            ))}
          </div>

          {/* Farm-to-foyer wide card */}
          <Reveal delay={150} className="mt-6">
            <div className="bg-[#b90064] rounded-2xl p-8 flex flex-col sm:flex-row gap-8 items-center">
              <div className="w-20 h-20 shrink-0 rounded-full overflow-hidden border-4 border-white/20 relative">
                <Image
                  src="https://images.unsplash.com/photo-1563241527-3004b7be0ffd?w=200&h=200&fit=crop&q=80"
                  alt="Fresh blooms with dew"
                  fill
                  sizes="80px"
                  className="object-cover"
                />
              </div>
              <div>
                <h3 className="font-eb-garamond text-2xl text-white mb-2">Farm to foyer</h3>
                <p className="text-white/80 text-sm leading-relaxed max-w-lg">
                  Shorter supply chains help your bouquet arrive vibrant and fragrant — so you can
                  enjoy them longer, and trust where they came from.
                </p>
              </div>
            </div>
          </Reveal>

        </div>
      </section>

      {/* ── TEAM ─────────────────────────────────────────────────────────── */}
      <section className="py-20 md:py-28">
        <div className="max-w-5xl mx-auto px-6">

          <Reveal className="text-center mb-14">
            <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#b90064] block mb-3">
              Meet the artisans
            </span>
            <h2 className="font-eb-garamond text-4xl md:text-5xl text-gray-900">
              The hands behind the bloom
            </h2>
          </Reveal>

        <div className="grid md:grid-cols-3 gap-6">
  {team.map((person, i) => (
    <Reveal key={person.name} delay={i * 100}>
      <div className="relative h-[420px] rounded-[2rem] overflow-hidden">
        <Image
          src={person.img}
          alt={person.alt}
          fill
          sizes="(max-width: 768px) 100vw, 33vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#b90064]/80 via-transparent to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 p-5">
          <p className="font-eb-garamond italic text-white/90 text-sm leading-snug mb-2">
            "{person.quote}"
          </p>
          <h4 className="font-eb-garamond text-base text-white">{person.name}</h4>
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white/60 mt-1">
            {person.role}
          </p>
        </div>
      </div>
    </Reveal>
  ))}
</div>
        </div>
      </section>




      {/* ── CTA / NEWSLETTER ─────────────────────────────────────────────── */}
      <section className="py-20 md:py-24">
        <div className="max-w-2xl mx-auto px-6">
          <Reveal>
            <div className="bg-white rounded-2xl p-10 md:p-14 border border-pink-100/60 text-center">
              <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#b90064] block mb-4">
                Stay in bloom
              </span>
              <h2 className="font-eb-garamond text-3xl md:text-4xl text-gray-900 mb-3">
                Let your story bloom
              </h2>
              <p className="text-gray-500 text-sm leading-relaxed mb-8 max-w-sm mx-auto">
                Seasonal picks, care tips from our studio, and early access to limited stems.
              </p>

              {subscribed ? (
                <div
                  className="flex items-center justify-center gap-2 text-green-600 font-medium"
                  style={{ animation: "fadeUp 0.5s ease" }}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                    <path d="M5 13l4 4L19 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  You're on the list — welcome!
                </div>
              ) : (
                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                  <input
                    type="email"
                    placeholder="Your email address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleSubscribe()}
                    className="flex-1 rounded-full border border-pink-200 px-5 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#b90064]/25 text-gray-700 placeholder:text-gray-400"
                  />
                  <button
                    type="button"
                    onClick={handleSubscribe}
                    className="rounded-full bg-[#b90064] text-white text-sm font-semibold px-8 py-3 hover:bg-[#9c0056] active:scale-[0.97] transition-all duration-200"
                  >
                    Subscribe
                  </button>
                </div>
              )}
            </div>
          </Reveal>
        </div>
      </section>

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