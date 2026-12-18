"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useState, type ReactNode } from "react";
import { useSiteConfig } from "../../site/SiteConfigProvider";
import { AdminDataProvider } from "../_lib/store";
import { Icon, ToastProvider, type IconName } from "./ui";

export type AdminSection = "dashboard" | "orders" | "products" | "customers" | "content";

export const NAV_ITEMS: { id: AdminSection; label: string; icon: IconName }[] = [
  { id: "dashboard", label: "Dashboard", icon: "dashboard" },
  { id: "orders", label: "Orders", icon: "orders" },
  { id: "products", label: "Products", icon: "products" },
  { id: "customers", label: "Customers", icon: "customers" },
  { id: "content", label: "Site content", icon: "content" },
];

export function sectionHref(id: AdminSection) {
  return id === "dashboard" ? "/admin" : `/admin?section=${id}`;
}

export function parseSection(raw: string | null): AdminSection {
  if (raw === "inventory") return "products"; // old name
  if (raw === "site") return "content"; // old name
  return NAV_ITEMS.some((n) => n.id === raw) ? (raw as AdminSection) : "dashboard";
}

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const params = useSearchParams();
  const active: AdminSection = pathname.startsWith("/admin/orders") ? "orders" : parseSection(params.get("section"));

  return (
    <nav className="space-y-0.5">
      {NAV_ITEMS.map((item) => {
        const isActive = item.id === active;
        return (
          <Link
            key={item.id}
            href={sectionHref(item.id)}
            onClick={onNavigate}
            aria-current={isActive ? "page" : undefined}
            className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
              isActive ? "bg-pink-50 text-[#b90064]" : "text-stone-600 hover:bg-stone-100 hover:text-stone-900"
            }`}
          >
            <Icon name={item.icon} className={`w-[18px] h-[18px] ${isActive ? "" : "text-stone-400"}`} />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const { config } = useSiteConfig();
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 px-5 py-5">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-pink-50 text-lg">{config.brand.logoEmoji}</div>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-stone-900">{config.brand.name}</p>
          <p className="text-xs text-stone-500">Store admin</p>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto px-3 py-2">
        <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-stone-400">Manage</p>
        <Suspense fallback={null}>
          <NavLinks onNavigate={onNavigate} />
        </Suspense>
      </div>
      <div className="border-t border-stone-100 p-3">
        <a
          href="/"
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-stone-600 hover:bg-stone-100 hover:text-stone-900"
        >
          <Icon name="store" className="w-[18px] h-[18px] text-stone-400" />
          View storefront
          <Icon name="external" className="ml-auto w-3.5 h-3.5 text-stone-400" />
        </a>
        <p className="px-3 pt-2 text-[11px] leading-snug text-stone-400">Data is saved in this browser only.</p>
      </div>
    </div>
  );
}

export default function AdminShell({ children }: { children: ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { config } = useSiteConfig();

  return (
    <AdminDataProvider>
    <ToastProvider>
      <div className="min-h-screen bg-stone-50 text-stone-900">
        {/* Desktop sidebar */}
        <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 border-r border-stone-200 bg-white lg:block print:!hidden">
          <Sidebar />
        </aside>

        {/* Mobile drawer */}
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <div className="absolute inset-0 bg-stone-900/40" onClick={() => setMobileOpen(false)} />
            <aside className="absolute inset-y-0 left-0 w-64 bg-white shadow-xl">
              <Sidebar onNavigate={() => setMobileOpen(false)} />
            </aside>
          </div>
        )}

        <div className="lg:pl-60 print:!pl-0">
          {/* Mobile top bar */}
          <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b border-stone-200 bg-white/90 px-4 backdrop-blur lg:hidden print:hidden">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="-ml-1 inline-flex h-9 w-9 items-center justify-center rounded-lg text-stone-600 hover:bg-stone-100"
              aria-label="Open menu"
            >
              <Icon name="menu" />
            </button>
            <span className="text-lg">{config.brand.logoEmoji}</span>
            <span className="text-sm font-semibold">{config.brand.name} admin</span>
          </header>

          <main className="mx-auto max-w-[1680px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</main>
        </div>
      </div>
    </ToastProvider>
    </AdminDataProvider>
  );
}
