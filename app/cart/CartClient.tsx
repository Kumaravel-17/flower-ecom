"use client";

import Image from "next/image";
import { useMemo, useState } from "react";

type CartLine = {
  id: string;
  name: string;
  subtitle: string;
  unitPrice: number;
  qty: number;
  image: string;
  imageAlt: string;
};

const INITIAL_LINES: CartLine[] = [
  {
    id: "1",
    name: "Midnight Blush Symphony",
    subtitle: "Luxe Arrangement • Sustainable Sourcing",
    unitPrice: 125,
    qty: 1,
    image:
      "https://images.unsplash.com/photo-1563241527-3004b7be0ffd?w=400&h=400&fit=crop&q=80",
    imageAlt: "Pink peonies in a glass vase",
  },
  {
    id: "2",
    name: "Golden Hour Whisper",
    subtitle: "Seasonal Selection • Hand-tied Bouquet",
    unitPrice: 85,
    qty: 2,
    image:
      "https://images.unsplash.com/photo-1490750967868-88aa4486c946?w=400&h=400&fit=crop&q=80",
    imageAlt: "Yellow spring flowers in natural light",
  },
];

const SHIPPING_FLAT = 15;
/** Matches reference totals: tax ≈ 8.31% of subtotal at $295 → $24.50 */
const TAX_RATE = 24.5 / 295;

function formatMoney(n: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(n);
}

export default function CartClient() {
  const [lines, setLines] = useState<CartLine[]>(INITIAL_LINES);
  const [giftNote, setGiftNote] = useState("");
  const [promo, setPromo] = useState("");

  const subtotal = useMemo(
    () => lines.reduce((sum, l) => sum + l.unitPrice * l.qty, 0),
    [lines]
  );

  const taxes = Math.round(subtotal * TAX_RATE * 100) / 100;
  const total = subtotal + SHIPPING_FLAT + taxes;

  function updateQty(id: string, delta: number) {
    setLines((prev) =>
      prev.map((l) => {
        if (l.id !== id) return l;
        const next = Math.max(1, l.qty + delta);
        return { ...l, qty: next };
      })
    );
  }

  function removeLine(id: string) {
    setLines((prev) => prev.filter((l) => l.id !== id));
  }

  return (
    <div className="bg-[#FFF0F5] min-h-[calc(100vh-12rem)]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
        <div className="flex items-baseline gap-4 mb-2">
          <h1 className="font-eb-garamond text-4xl sm:text-5xl text-[#b90064] tracking-tight">
            Your cart
          </h1>
          <span className="bg-pink-100 text-[#b90064] px-3 py-1 rounded-full text-xs font-bold tracking-widest">
            {lines.reduce((sum, l) => sum + l.qty, 0)} ITEMS
          </span>
        </div>
        <p className="text-gray-600 text-sm sm:text-base mb-10">
          Review your selection of bespoke blooms before checkout.
        </p>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-10 items-start">
          {/* Left: lines + gift note */}
          <div className="lg:col-span-2 space-y-6">
            {lines.length === 0 ? (
              <div className="ambient-card rounded-xl p-10 text-center text-gray-600">
                <p className="font-eb-garamond text-xl text-[#b90064] mb-2">
                  Your cart is empty
                </p>
                <a
                  href="/shop"
                  className="inline-flex mt-4 rounded-full bg-[#b90064] text-white text-sm font-semibold px-6 py-3 hover:bg-[#9c0056] transition-colors"
                >
                  Continue shopping
                </a>
              </div>
            ) : (
              lines.map((line) => (
                <article
                  key={line.id}
                  className="ambient-card rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row gap-4 relative"
                >
                  <button
                    type="button"
                    onClick={() => removeLine(line.id)}
                    className="absolute top-3 right-3 sm:top-4 sm:right-4 p-2 rounded-lg text-gray-400 hover:text-[#b90064] hover:bg-pink-50 transition-colors"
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

                  <div className="relative w-full sm:w-36 h-40 sm:h-32 shrink-0 rounded-lg overflow-hidden bg-pink-50">
                    <Image
                      src={line.image}
                      alt={line.imageAlt}
                      fill
                      className="object-cover"
                      sizes="(max-width: 640px) 100vw, 144px"
                    />
                  </div>

                  <div className="flex-1 min-w-0 pr-10 sm:pr-12">
                    <h2 className="font-eb-garamond text-xl text-gray-900">
                      {line.name}
                    </h2>
                    <p className="text-sm text-gray-500 mt-1">{line.subtitle}</p>

                    <div className="flex flex-wrap items-center justify-between gap-4 mt-5">
                      <div className="inline-flex items-center rounded-full bg-gray-100 border border-gray-200/80">
                        <button
                          type="button"
                          className="w-9 h-9 flex items-center justify-center text-gray-600 hover:text-[#b90064] transition-colors"
                          onClick={() => updateQty(line.id, -1)}
                          aria-label="Decrease quantity"
                        >
                          −
                        </button>
                        <span className="min-w-[2rem] text-center text-sm font-semibold text-gray-800">
                          {line.qty}
                        </span>
                        <button
                          type="button"
                          className="w-9 h-9 flex items-center justify-center text-gray-600 hover:text-[#b90064] transition-colors"
                          onClick={() => updateQty(line.id, 1)}
                          aria-label="Increase quantity"
                        >
                          +
                        </button>
                      </div>
                      <p className="font-eb-garamond text-2xl text-[#b90064] font-medium tabular-nums">
                        {formatMoney(line.unitPrice * line.qty)}
                      </p>
                    </div>
                  </div>
                </article>
              ))
            )}

            {lines.length > 0 && (
              <div className="rounded-xl border border-pink-100 bg-pink-50/60 p-5 sm:p-6">
                <div className="flex items-start gap-3 mb-4">
                  <span className="text-xl" aria-hidden>
                    🎁
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-gray-800">
                      Add a complimentary hand-written note
                    </p>
                    <p className="text-xs text-gray-500 mt-0.5">
                      We&apos;ll tuck it in with your delivery.
                    </p>
                  </div>
                </div>
                <label htmlFor="gift-note" className="sr-only">
                  Gift note
                </label>
                <textarea
                  id="gift-note"
                  rows={4}
                  value={giftNote}
                  onChange={(e) => setGiftNote(e.target.value)}
                  placeholder="What story would you like to tell?"
                  className="w-full rounded-xl border border-pink-100 bg-white px-4 py-3 text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#e6007e]/40 focus:border-[#b90064]/30 resize-none"
                />
              </div>
            )}
          </div>

          {/* Right: summary */}
          <aside className="lg:col-span-1 space-y-6">
            <div className="ambient-card rounded-xl p-6 sm:p-7">
              <h2 className="font-eb-garamond text-2xl text-gray-900 mb-6">
                Order summary
              </h2>

              <dl className="space-y-3 text-sm">
                <div className="flex justify-between text-gray-600">
                  <dt>Subtotal</dt>
                  <dd className="font-medium text-gray-900 tabular-nums">
                    {formatMoney(subtotal)}
                  </dd>
                </div>
                <div className="flex justify-between text-gray-600">
                  <dt>Estimated shipping</dt>
                  <dd className="font-medium text-gray-900 tabular-nums">
                    {lines.length === 0 ? formatMoney(0) : formatMoney(SHIPPING_FLAT)}
                  </dd>
                </div>
                <div className="flex justify-between text-gray-600">
                  <dt>Taxes</dt>
                  <dd className="font-medium text-gray-900 tabular-nums">
                    {lines.length === 0 ? formatMoney(0) : formatMoney(taxes)}
                  </dd>
                </div>
                <div className="border-t border-gray-100 pt-4 mt-4 flex justify-between items-baseline">
                  <dt className="text-base font-semibold text-gray-900">Total</dt>
                  <dd className="font-eb-garamond text-3xl text-[#b90064] font-medium tabular-nums">
                    {formatMoney(lines.length === 0 ? 0 : total)}
                  </dd>
                </div>
              </dl>

              <button
                type="button"
                disabled={lines.length === 0}
                className="mt-8 w-full rounded-xl bg-[#b90064] text-white text-sm font-bold tracking-wide py-4 hover:bg-[#9c0056] disabled:opacity-40 disabled:pointer-events-none transition-colors shadow-md shadow-pink-900/10"
              >
                PROCEED TO CHECKOUT
              </button>

              <p className="mt-4 flex items-center justify-center gap-2 text-xs text-gray-500">
                <svg className="w-4 h-4 text-[#b90064]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                  />
                </svg>
                Secure checkout guaranteed
              </p>
            </div>

            <div className="ambient-card rounded-xl p-5">
              <label htmlFor="promo" className="text-xs font-semibold uppercase tracking-wider text-gray-600">
                Promo code
              </label>
              <div className="flex gap-2 mt-2">
                <input
                  id="promo"
                  type="text"
                  value={promo}
                  onChange={(e) => setPromo(e.target.value)}
                  placeholder="Enter code"
                  className="flex-1 min-w-0 rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#e6007e]/30"
                />
                <button
                  type="button"
                  className="shrink-0 rounded-xl bg-gray-200 text-gray-800 text-sm font-semibold px-4 py-2.5 hover:bg-gray-300 transition-colors"
                >
                  Apply
                </button>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-xl border border-pink-100 bg-white/80 px-4 py-4">
              <span
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-pink-100 text-lg"
                aria-hidden
              >
                🌿
              </span>
              <div>
                <p className="text-sm font-bold text-gray-900">Carbon neutral delivery</p>
                <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                  We offset the footprint of every bloom.
                </p>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
