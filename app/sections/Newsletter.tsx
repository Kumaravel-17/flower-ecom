"use client";

import { useState } from "react";
import { useSiteConfig } from "../site/SiteConfigProvider";

export default function Newsletter() {
  const { config } = useSiteConfig();
  const { newsletter, design } = config;
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim()) {
      setSubscribed(true);
      setEmail("");
      setTimeout(() => setSubscribed(false), 3000);
    }
  };

  return (
    <section className="py-12 sm:py-16 bg-gradient-to-r from-pink-100 via-rose-100 to-fuchsia-100">
      <div className="max-w-2xl mx-auto text-center px-4 sm:px-6">
        <span className="text-3xl sm:text-4xl block mb-4">{newsletter.emoji}</span>
        <h2 className="text-2xl sm:text-3xl font-black text-gray-900 mb-3">{newsletter.title}</h2>
        <p className="text-gray-500 mb-6 sm:mb-8 px-2 sm:px-0">{newsletter.description}</p>
        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="your@email.com"
            className="flex-1 px-5 py-3.5 rounded-full border border-pink-200 bg-white text-gray-700 text-sm focus:outline-none focus:ring-2 focus:ring-pink-400 transition-all"
            required
          />
          <button
            type="submit"
            className={`font-bold px-7 py-3.5 rounded-full text-sm transition-all duration-200 whitespace-nowrap active:scale-95 ${
              subscribed ? "bg-green-500 text-white" : "text-white hover:brightness-110"
            }`}
            style={!subscribed ? { backgroundColor: design.primary } : undefined}
          >
            {subscribed ? "Subscribed! 🎉" : newsletter.buttonLabel}
          </button>
        </form>
        <p className="text-xs text-gray-400 mt-4">{newsletter.footnote}</p>
      </div>
    </section>
  );
}
