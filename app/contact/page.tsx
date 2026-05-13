import type { Metadata } from "next";
import Image from "next/image";

export const metadata: Metadata = {
  title: "Contact Us | Florenza Bloom Studio",
  description:
    "Reach our studio for bespoke arrangements, delivery questions, and special occasions.",
};

export default function ContactPage() {
  return (
    <div className="bg-[#FFF0F5]">
      {/* Hero Section */}
      <section className="relative h-[min(52vh,420px)] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <Image
            src="https://images.unsplash.com/photo-1526047932273-341f2a7631f9?ixlib=rb-4.0.3&auto=format&fit=crop&w=1600&q=80"
            alt="Soft pink and white peonies in morning light"
            fill
            className="object-cover"
            priority
            sizes="100vw"
          />
          <div className="absolute inset-0 bg-white/25 backdrop-blur-[2px]" aria-hidden />
        </div>
        <div className="relative z-10 text-center px-4 max-w-3xl mx-auto py-16">
          <h1 className="font-eb-garamond text-4xl sm:text-5xl md:text-6xl text-[#b90064] mb-4">
            Every bloom tells a story.
          </h1>
          <p className="text-gray-700 text-base sm:text-lg leading-relaxed">
            We&apos;re here to help you articulate your most precious moments. Reach out to our
            studio for bespoke arrangements and inquiries.
          </p>
        </div>
      </section>

      {/* Contact Form & Info */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Form */}
          <div className="lg:col-span-7 ambient-card rounded-xl p-8 md:p-10 lg:p-12">
            <h2 className="font-eb-garamond text-3xl text-gray-900 mb-8">Send us a message</h2>
            <form className="space-y-6" action="#" method="post">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label htmlFor="contact-name" className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Name
                  </label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    placeholder="Your name"
                    className="w-full rounded-lg border border-pink-100 bg-white px-4 py-3 text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#e6007e]/35 focus:border-[#b90064]/40"
                  />
                </div>
                <div className="space-y-2">
                  <label htmlFor="contact-email" className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Email
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    placeholder="hello@example.com"
                    className="w-full rounded-lg border border-pink-100 bg-white px-4 py-3 text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#e6007e]/35 focus:border-[#b90064]/40"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label htmlFor="contact-subject" className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Subject
                </label>
                <input
                  id="contact-subject"
                  name="subject"
                  type="text"
                  placeholder="Bespoke wedding inquiry"
                  className="w-full rounded-lg border border-pink-100 bg-white px-4 py-3 text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#e6007e]/35 focus:border-[#b90064]/40"
                />
              </div>
              <div className="space-y-2">
                <label htmlFor="contact-message" className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Message
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={5}
                  placeholder="Tell us about the story you want to share..."
                  className="w-full rounded-lg border border-pink-100 bg-white px-4 py-3 text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#e6007e]/35 focus:border-[#b90064]/40 resize-none"
                />
              </div>
              <button
                type="submit"
                className="rounded-full bg-[#e6007e] text-white px-8 py-3.5 text-sm font-bold tracking-wide hover:bg-[#c9006c] active:scale-[0.98] transition-all shadow-md shadow-pink-600/20"
              >
                Deliver message
              </button>
            </form>
          </div>

          {/* Sidebar Info */}
          <div className="lg:col-span-5 space-y-8">
            <div className="ambient-card rounded-xl p-8 md:p-10">
              <h3 className="font-eb-garamond text-2xl text-[#b90064] mb-6">The boutique studio</h3>
              <div className="space-y-8">
                <div className="flex gap-4">
                  <span className="text-[#e6007e] mt-0.5" aria-hidden>
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1.75}
                        d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                      />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  </span>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-gray-800 mb-1">Studio address</p>
                    <p className="text-sm text-gray-600 leading-relaxed">
                      122 Blossom Lane, Suite 4
                      <br />
                      Bengaluru, KA 560001
                    </p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <span className="text-[#e6007e] mt-0.5" aria-hidden>
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1.75}
                        d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                      />
                    </svg>
                  </span>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-gray-800 mb-1">Direct line</p>
                    <p className="text-sm text-gray-600">+91 80 5555 0192</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <span className="text-[#e6007e] mt-0.5" aria-hidden>
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1.75}
                        d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                  </span>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-gray-800 mb-1">Boutique hours</p>
                    <div className="text-sm text-gray-600 space-y-1">
                      <p className="flex justify-between gap-8 max-w-xs">
                        <span>Mon — Fri</span>
                        <span>09:00 — 18:00</span>
                      </p>
                      <p className="flex justify-between gap-8 max-w-xs">
                        <span>Saturday</span>
                        <span>10:00 — 16:00</span>
                      </p>
                      <p className="flex justify-between gap-8 max-w-xs text-[#8e6f77]">
                        <span>Sunday</span>
                        <span>Closed for care</span>
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Map / Studio Image */}
            <div className="ambient-card rounded-xl overflow-hidden h-[280px] relative">
              <div className="absolute inset-0 bg-[#b90064]/5 z-10 pointer-events-none" aria-hidden />
              <Image
                src="https://images.unsplash.com/photo-1562690868-60bbe7293e94?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80"
                alt="Elegant floral studio interior"
                fill
                className="object-cover opacity-90"
                sizes="(max-width: 1024px) 100vw, 40vw"
              />
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20">
                <div className="w-12 h-12 bg-[#e6007e] text-white rounded-full flex items-center justify-center shadow-lg">
                  <span className="text-lg" aria-hidden>
                    🌸
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer CTA */}
      <section className="bg-pink-50/80 py-8 border-y border-pink-100/80">
        <div className="max-w-6xl mx-auto px-4 text-center">
          <p className="text-sm sm:text-base text-gray-600 italic">
            Planning an event?{" "}
            <a href="#" className="text-[#b90064] font-semibold not-italic hover:underline">
              Download our floral event guide
            </a>
          </p>
        </div>
      </section>
    </div>
  );
}