"use client";

import Image from "next/image";
import { useState, type FormEvent } from "react";
import Reveal from "../components/Reveal";
import { contactApi } from "../lib/api";
import { BANNER_STYLES } from "../lib/bannerStyles";
import { useSiteConfig } from "../site/SiteConfigProvider";

export default function ContactClient() {
  const { config } = useSiteConfig();
  const { contact } = config;

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!name.trim()) return setError("Please enter your name.");
    if (!email.trim()) return setError("Please enter your email address.");
    if (!message.trim()) return setError("Please enter your message.");

    setSubmitting(true);
    try {
      const res = await contactApi.send({
        name: name.trim(),
        email: email.trim(),
        subject: subject.trim(),
        message: message.trim(),
      });
      setSuccess(res.message || "Your message has been sent. We'll get back to you soon.");
      setName("");
      setEmail("");
      setSubject("");
      setMessage("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send your message. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#FFF0F5]">
      {/* Hero Section */}
      <section className="relative h-[min(52vh,420px)] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          {contact.heroImage && (
            <Image
              src={contact.heroImage}
              alt={contact.heroImageAlt || contact.title || "Contact"}
              fill
              className="ken-burns object-cover"
              priority
              sizes="100vw"
            />
          )}
          <div
            className="absolute inset-0"
            style={{ background: BANNER_STYLES.overlayCenter }}
            aria-hidden
          />
        </div>
        <div className="relative z-10 text-center px-4 max-w-3xl mx-auto py-16 space-y-5">
          {contact.eyebrow && (
            <span className={`${BANNER_STYLES.eyebrow} hero-enter`} style={{ animationDelay: "60ms" }}>
              {contact.eyebrow}
            </span>
          )}
          {contact.title && (
            <h1 className={`${BANNER_STYLES.title} hero-enter`} style={{ animationDelay: "160ms" }}>
              {contact.title}
            </h1>
          )}
          {contact.description && (
            <p className={`${BANNER_STYLES.description} hero-enter`} style={{ animationDelay: "260ms" }}>
              {contact.description}
            </p>
          )}
        </div>
      </section>

      {/* Contact Form & Info */}
      <section className={`${BANNER_STYLES.container} py-14 lg:py-20`}>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          {/* Form */}
          <Reveal variant="left" className="lg:col-span-7 ambient-card rounded-xl p-8 md:p-10 lg:p-12 h-full flex flex-col">
            {contact.formTitle && (
              <h2 className={`${BANNER_STYLES.sectionTitle} mb-8`}>{contact.formTitle}</h2>
            )}
            <form className="space-y-6 flex-1 flex flex-col" onSubmit={(e) => void handleSubmit(e)}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label htmlFor="contact-name" className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Name
                  </label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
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
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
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
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Inquiry subject"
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
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell us about your request..."
                  className="w-full rounded-lg border border-pink-100 bg-white px-4 py-3 text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#e6007e]/35 focus:border-[#b90064]/40 resize-none"
                />
              </div>

              {error && (
                <p className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm text-rose-700">
                  {error}
                </p>
              )}
              {success && (
                <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-700">
                  {success}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="btn-sheen self-start mt-auto rounded-full bg-[var(--site-primary,#db2777)] text-white px-7 py-3 text-sm font-semibold tracking-wide hover:brightness-110 hover:-translate-y-0.5 active:scale-[0.98] disabled:opacity-60 disabled:pointer-events-none transition-all shadow-md shadow-pink-600/20"
              >
                {submitting ? "Sending…" : contact.submitLabel || "Send message"}
              </button>
            </form>
          </Reveal>

          {/* Sidebar Info */}
          <Reveal variant="right" delay={120} className="lg:col-span-5 h-full">
            <div className="ambient-card rounded-xl p-8 md:p-10 h-full flex flex-col justify-between">
              <div>
                {contact.sidebarTitle && (
                  <h3 className={`${BANNER_STYLES.cardTitle} text-[#b90064] mb-6`}>{contact.sidebarTitle}</h3>
                )}
                <div className="space-y-8">
                  {(contact.addressLine1 || contact.addressLine2) && (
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
                        <p className="text-xs font-bold uppercase tracking-wider text-gray-800 mb-1">{contact.addressLabel}</p>
                        <p className={BANNER_STYLES.cardDescription}>
                          {contact.addressLine1}
                          {contact.addressLine2 && (
                            <>
                              <br />
                              {contact.addressLine2}
                            </>
                          )}
                        </p>
                      </div>
                    </div>
                  )}

                  {contact.phone && (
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
                        <p className="text-xs font-bold uppercase tracking-wider text-gray-800 mb-1">{contact.phoneLabel}</p>
                        <p className={BANNER_STYLES.cardDescription}>{contact.phone}</p>
                      </div>
                    </div>
                  )}

                  {contact.hours.length > 0 && (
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
                        <p className="text-xs font-bold uppercase tracking-wider text-gray-800 mb-1">{contact.hoursLabel}</p>
                        <div className="text-sm text-gray-600 space-y-1">
                          {contact.hours.map((h, i) => (
                            <p key={`${h.day}-${i}`} className="flex justify-between gap-8 max-w-xs">
                              <span>{h.day}</span>
                              <span>{h.time}</span>
                            </p>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {(contact.dispatchEyebrow || contact.dispatchNote) && (
                <div className="mt-10 pt-6 border-t border-[#f0e2e8]">
                  {contact.dispatchEyebrow && (
                    <p className="font-dm-sans text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8e6f77] mb-1.5">
                      {contact.dispatchEyebrow}
                    </p>
                  )}
                  {contact.dispatchNote && (
                    <p className="font-eb-garamond italic text-lg text-[#5a3f47] leading-snug">
                      {contact.dispatchNote}
                    </p>
                  )}
                </div>
              )}
            </div>
          </Reveal>
        </div>
      </section>

      {/* Footer CTA */}
      {(contact.footerCtaPrefix || contact.footerCtaLabel) && (
        <section className="bg-pink-50/80 py-8 border-y border-pink-100/80">
          <div className={`${BANNER_STYLES.container} text-center`}>
            <p className="text-sm sm:text-base text-gray-600 italic">
              {contact.footerCtaPrefix}{" "}
              {contact.footerCtaLabel && (
                <a href={contact.footerCtaHref || "#"} className="text-[#b90064] font-semibold not-italic hover:underline">
                  {contact.footerCtaLabel}
                </a>
              )}
            </p>
          </div>
        </section>
      )}
    </div>
  );
}
