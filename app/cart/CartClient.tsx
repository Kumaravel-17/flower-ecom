"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import Reveal from "../components/Reveal";
import { ordersApi, type ApiOrder } from "../lib/api";
import { BANNER_STYLES } from "../lib/bannerStyles";
import { useCart } from "../site/CartProvider";
import { useSiteConfig } from "../site/SiteConfigProvider";

export default function CartClient() {
  const { config } = useSiteConfig();
  const { items, totalCount, subtotal, updateQty, removeItem, clearCart } = useCart();
  const sym = config.pricing.currencySymbol || "₹";
  const showPrice = config.pricing.showPrice !== false;

  const [customer, setCustomer] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [giftNote, setGiftNote] = useState("");
  const [showCheckout, setShowCheckout] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<ApiOrder | null>(null);

  const shipping = items.length === 0 || subtotal >= 999 ? 0 : 99;
  const tax = Math.round(subtotal * 0.05);
  const total = subtotal + shipping + tax;

  const formatMoney = (n: number) => `${sym}${Math.round(n).toLocaleString("en-IN")}`;

  const handleBookOrder = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!customer.trim()) return setError("Please enter your full name.");
    if (!phone.trim() && !email.trim()) return setError("Please enter a phone number or email.");
    if (!address.trim()) return setError("Please enter your delivery address.");
    if (items.length === 0) return setError("Your bag is empty.");

    setSubmitting(true);
    try {
      const res = await ordersApi.create({
        customer: customer.trim(),
        phone: phone.trim(),
        email: email.trim(),
        address: address.trim(),
        giftNote: giftNote.trim(),
        lineItems: items.map((item) => ({
          productId: item.productId,
          productName: item.name,
          image: item.image,
          size: item.size,
          quantity: item.qty,
          price: item.unitPrice,
        })),
        shipping,
        tax,
        type: "Online",
        status: "Pending",
      });
      setConfirmedOrder(res.data);
      clearCart();
      setShowCheckout(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not place your order. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedOrder) {
    return (
      <div className="bg-[#fcf9f8] min-h-[calc(100vh-12rem)] py-16 px-4">
        <div className="max-w-2xl mx-auto ambient-card rounded-3xl p-8 sm:p-12 text-center space-y-6">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#f9eff3] border border-[#ebd7df] text-3xl">
            🌸
          </div>
          <span className={BANNER_STYLES.eyebrow}>Order Confirmed</span>
          <h1 className="font-eb-garamond italic text-4xl sm:text-5xl text-[#1c1b1b]">
            Thank you, {confirmedOrder.customer}
          </h1>
          <p className="font-dm-sans text-[#5a3f47] text-base max-w-md mx-auto">
            Your bouquet booking has been received and is now listed with our studio team.
          </p>

          <div className="rounded-2xl bg-[#fcf9f8] border border-[#f0e2e8] p-6 text-left space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-[#8e6f77]">Order ID</span>
              <span className="font-mono font-semibold text-[#1c1b1b]">{confirmedOrder.orderNumber}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#8e6f77]">Status</span>
              <span className="font-semibold text-[var(--site-primary,#db2777)]">{confirmedOrder.status}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-[#8e6f77] shrink-0">Items</span>
              <span className="text-right text-[#1c1b1b]">{confirmedOrder.items}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#8e6f77]">Delivery Address</span>
              <span className="text-right text-[#1c1b1b] max-w-xs">{confirmedOrder.address}</span>
            </div>
            {showPrice && (
              <div className="flex justify-between pt-3 border-t border-[#efe2e8] text-base font-semibold">
                <span className="text-[#1c1b1b]">Total</span>
                <span className="text-[var(--site-primary,#db2777)] tabular-nums">
                  {formatMoney(confirmedOrder.total)}
                </span>
              </div>
            )}
          </div>

          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link href="/shop" className={BANNER_STYLES.buttonPrimary}>
              Continue Shopping
            </Link>
            <Link href="/" className={BANNER_STYLES.buttonSecondary}>
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#fcf9f8] min-h-[calc(100vh-12rem)]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
        <div className="hero-enter flex items-baseline gap-4 mb-2">
          <h1 className={BANNER_STYLES.title}>Your bag</h1>
          <span className={BANNER_STYLES.eyebrow}>{totalCount} ITEMS</span>
        </div>
        <p className={`${BANNER_STYLES.description} hero-enter mb-10`} style={{ animationDelay: "120ms" }}>
          Review your bespoke blooms and complete your booking details below.
        </p>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-10 items-start">
          {/* Left: lines + gift note + checkout form */}
          <div className="lg:col-span-2 space-y-6">
            {items.length === 0 ? (
              <div className="ambient-card rounded-2xl p-12 text-center text-[#5a3f47]">
                <p className="font-eb-garamond italic text-2xl text-[#1c1b1b] mb-2">
                  Your bag is currently empty
                </p>
                <p className="font-dm-sans text-sm text-[#8e6f77] mb-6">
                  Explore our collection and add your favourite bouquets to book an order.
                </p>
                <Link href="/shop" className={BANNER_STYLES.buttonPrimary}>
                  Browse Bouquets
                </Link>
              </div>
            ) : (
              items.map((line) => (
                <article
                  key={line.key}
                  className="ambient-card rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row gap-4 relative"
                >
                  <button
                    type="button"
                    onClick={() => removeItem(line.key)}
                    className="absolute top-3 right-3 sm:top-4 sm:right-4 p-2 rounded-lg text-[#8e6f77] hover:text-[var(--site-primary,#db2777)] hover:bg-[#f9eff3] transition-colors"
                    aria-label={`Remove ${line.name}`}
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1.75}
                        d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                      />
                    </svg>
                  </button>

                  <div className="relative w-full sm:w-36 h-40 sm:h-32 shrink-0 rounded-xl overflow-hidden bg-[#f8eff3]">
                    {line.image && (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={line.image}
                        alt={line.name}
                        className="w-full h-full object-cover"
                      />
                    )}
                  </div>

                  <div className="flex-1 min-w-0 pr-10 sm:pr-12">
                    <p className="font-dm-sans text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8e6f77]">
                      {line.category} · {line.size}
                    </p>
                    <h2 className="font-eb-garamond text-2xl text-[#1c1b1b] mt-0.5">{line.name}</h2>

                    <div className="flex flex-wrap items-center justify-between gap-4 mt-5">
                      <div className="inline-flex items-center rounded-full bg-[#f8eff3] border border-[#ebd7df]">
                        <button
                          type="button"
                          className="w-9 h-9 flex items-center justify-center text-[#5a3f47] hover:text-[var(--site-primary,#db2777)] transition-colors"
                          onClick={() => updateQty(line.key, -1)}
                          aria-label="Decrease quantity"
                        >
                          −
                        </button>
                        <span className="min-w-[2rem] text-center text-sm font-semibold text-[#1c1b1b]">
                          {line.qty}
                        </span>
                        <button
                          type="button"
                          className="w-9 h-9 flex items-center justify-center text-[#5a3f47] hover:text-[var(--site-primary,#db2777)] transition-colors"
                          onClick={() => updateQty(line.key, 1)}
                          aria-label="Increase quantity"
                        >
                          +
                        </button>
                      </div>
                      {showPrice && (
                        <p className="font-eb-garamond text-2xl text-[var(--site-primary,#db2777)] font-medium tabular-nums">
                          {formatMoney(line.unitPrice * line.qty)}
                        </p>
                      )}
                    </div>
                  </div>
                </article>
              ))
            )}

            {items.length > 0 && (
              <div className="rounded-2xl border border-[#ebd7df] bg-[#f9eff3]/60 p-5 sm:p-6">
                <div className="flex items-start gap-3 mb-4">
                  <span className="text-xl" aria-hidden>
                    🎁
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-[#1c1b1b]">
                      Add a complimentary handwritten note
                    </p>
                    <p className="text-xs text-[#8e6f77] mt-0.5">
                      We&apos;ll tuck it inside your delivery.
                    </p>
                  </div>
                </div>
                <textarea
                  id="gift-note"
                  rows={3}
                  value={giftNote}
                  onChange={(e) => setGiftNote(e.target.value)}
                  placeholder="What story would you like to share?"
                  className="w-full rounded-xl border border-[#ebd7df] bg-white px-4 py-3 text-sm text-[#1c1b1b] placeholder:text-[#9b848b] focus:outline-none focus:border-[var(--site-primary,#db2777)] resize-none"
                />
              </div>
            )}

            {/* Booking / Checkout Details Form */}
            {items.length > 0 && showCheckout && (
              <form
                id="booking-form"
                onSubmit={(e) => void handleBookOrder(e)}
                className="ambient-card rounded-2xl p-6 sm:p-8 space-y-5"
              >
                <div>
                  <span className={BANNER_STYLES.sectionEyebrow}>Booking Details</span>
                  <h2 className="font-eb-garamond italic text-3xl text-[#1c1b1b] mt-1">
                    Delivery information
                  </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="block space-y-1.5 sm:col-span-2">
                    <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[#8e6f77]">
                      Full Name *
                    </span>
                    <input
                      type="text"
                      value={customer}
                      onChange={(e) => setCustomer(e.target.value)}
                      placeholder="Your name"
                      required
                      className="w-full rounded-xl border border-[#e5cfd8] bg-white px-4 py-3 text-sm text-[#1c1b1b] placeholder:text-[#9b848b] focus:outline-none focus:border-[var(--site-primary,#db2777)]"
                    />
                  </label>
                  <label className="block space-y-1.5">
                    <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[#8e6f77]">
                      Phone *
                    </span>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="w-full rounded-xl border border-[#e5cfd8] bg-white px-4 py-3 text-sm text-[#1c1b1b] placeholder:text-[#9b848b] focus:outline-none focus:border-[var(--site-primary,#db2777)]"
                    />
                  </label>
                  <label className="block space-y-1.5">
                    <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[#8e6f77]">
                      Email
                    </span>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full rounded-xl border border-[#e5cfd8] bg-white px-4 py-3 text-sm text-[#1c1b1b] placeholder:text-[#9b848b] focus:outline-none focus:border-[var(--site-primary,#db2777)]"
                    />
                  </label>
                  <label className="block space-y-1.5 sm:col-span-2">
                    <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[#8e6f77]">
                      Delivery Address *
                    </span>
                    <textarea
                      rows={3}
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Flat / street, area, city, pincode"
                      required
                      className="w-full rounded-xl border border-[#e5cfd8] bg-white px-4 py-3 text-sm text-[#1c1b1b] placeholder:text-[#9b848b] focus:outline-none focus:border-[var(--site-primary,#db2777)] resize-none"
                    />
                  </label>
                </div>

                {error && (
                  <p className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-2.5 text-sm text-rose-700">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-sheen w-full rounded-full bg-[var(--site-primary,#db2777)] text-white text-sm font-semibold tracking-wide py-4 hover:brightness-110 disabled:opacity-50 transition-all"
                >
                  {submitting
                    ? "Placing Order…"
                    : showPrice
                      ? `Confirm Booking — ${formatMoney(total)}`
                      : "Confirm Booking"}
                </button>
              </form>
            )}
          </div>

          {/* Right: summary */}
          <Reveal variant="right" delay={120} className="lg:col-span-1 space-y-6">
            <div className="ambient-card rounded-2xl p-6 sm:p-7">
              <h2 className="font-eb-garamond text-2xl text-[#1c1b1b] mb-6">Order summary</h2>

              {showPrice ? (
                <dl className="space-y-3 text-sm">
                  <div className="flex justify-between text-[#5a3f47]">
                    <dt>Subtotal</dt>
                    <dd className="font-medium text-[#1c1b1b] tabular-nums">{formatMoney(subtotal)}</dd>
                  </div>
                  <div className="flex justify-between text-[#5a3f47]">
                    <dt>Shipping</dt>
                    <dd className="font-medium text-[#1c1b1b] tabular-nums">
                      {items.length === 0 ? formatMoney(0) : shipping === 0 ? "Free" : formatMoney(shipping)}
                    </dd>
                  </div>
                  <div className="flex justify-between text-[#5a3f47]">
                    <dt>Taxes (5%)</dt>
                    <dd className="font-medium text-[#1c1b1b] tabular-nums">
                      {items.length === 0 ? formatMoney(0) : formatMoney(tax)}
                    </dd>
                  </div>
                  <div className="border-t border-[#efe2e8] pt-4 mt-4 flex justify-between items-baseline">
                    <dt className="text-base font-semibold text-[#1c1b1b]">Total</dt>
                    <dd className="font-eb-garamond text-3xl text-[var(--site-primary,#db2777)] font-medium tabular-nums">
                      {formatMoney(items.length === 0 ? 0 : total)}
                    </dd>
                  </div>
                </dl>
              ) : (
                <dl className="space-y-3 text-sm">
                  {items.length === 0 ? (
                    <p className="text-[#8e6f77]">No items added yet.</p>
                  ) : (
                    items.map((line) => (
                      <div key={line.key} className="flex justify-between gap-4 text-[#5a3f47]">
                        <dt className="min-w-0 truncate">{line.name}</dt>
                        <dd className="shrink-0 font-semibold text-[#1c1b1b] tabular-nums">
                          × {line.qty}
                        </dd>
                      </div>
                    ))
                  )}
                  <div className="border-t border-[#efe2e8] pt-4 mt-4 flex justify-between items-baseline">
                    <dt className="text-base font-semibold text-[#1c1b1b]">Total items</dt>
                    <dd className="font-eb-garamond text-3xl text-[var(--site-primary,#db2777)] font-medium tabular-nums">
                      {totalCount}
                    </dd>
                  </div>
                </dl>
              )}

              {!showCheckout && (
                <button
                  type="button"
                  disabled={items.length === 0}
                  onClick={() => {
                    setShowCheckout(true);
                    setTimeout(() => {
                      document.getElementById("booking-form")?.scrollIntoView({ behavior: "smooth", block: "center" });
                    }, 80);
                  }}
                  className="btn-sheen mt-8 w-full rounded-full bg-[var(--site-primary,#db2777)] text-white text-sm font-semibold tracking-wide py-4 hover:brightness-110 hover:-translate-y-0.5 disabled:opacity-40 disabled:pointer-events-none transition-all shadow-md shadow-pink-900/10"
                >
                  PROCEED TO BOOKING
                </button>
              )}

              {showPrice && (
                <p className="mt-4 flex items-center justify-center gap-2 text-xs text-[#8e6f77]">
                  Free delivery on orders above ₹999
                </p>
              )}
            </div>

            <div className="flex items-start gap-3 rounded-2xl border border-[#f0e2e8] bg-white px-4 py-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#f9eff3] text-lg" aria-hidden>
                🌿
              </span>
              <div>
                <p className="text-sm font-semibold text-[#1c1b1b]">Freshness guaranteed</p>
                <p className="text-xs text-[#8e6f77] mt-1 leading-relaxed">
                  Every bouquet is hand-tied fresh to order with same-day dispatch.
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </div>
  );
}
