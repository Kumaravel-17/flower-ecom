"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo } from "react";
import BrandLogo from "../../components/BrandLogo";
import { useSiteConfig } from "../../site/SiteConfigProvider";
import { sectionHref } from "../_components/AdminShell";
import { Badge, Card, CardHeader, EmptyState, Icon, type IconName } from "../_components/ui";
import {
  OPEN_STATUSES,
  ORDER_STATUSES,
  STATUS_TONE,
  formatDate,
  initials,
  useOrders,
} from "../_lib/store";

const STATUS_COLOR: Record<string, string> = {
  Pending: "#f59e0b",
  Paid: "#8b5cf6",
  Processing: "#0ea5e9",
  Shipped: "#b90064",
  Delivered: "#10b981",
  Cancelled: "#f43f5e",
};

function monthKey(date: string) {
  return date.slice(0, 7); // YYYY-MM
}

function monthLabel(key: string) {
  const d = new Date(`${key}-01T00:00:00`);
  return d.toLocaleDateString("en-IN", { month: "short" });
}

/* ─── Pieces ─────────────────────────────────────────────────────────────── */

function Kpi({
  label,
  value,
  sub,
  icon,
  href,
  accent,
}: {
  label: string;
  value: string;
  sub: React.ReactNode;
  icon: IconName;
  href: string;
  accent: string;
}) {
  return (
    <Link href={href} className="group block">
      <Card className="relative h-full overflow-hidden p-5 transition-all group-hover:-translate-y-0.5 group-hover:shadow-md">
        <span className="absolute inset-x-0 top-0 h-1" style={{ background: accent }} />
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-sm font-medium text-stone-500">{label}</p>
            <p className="mt-2 text-3xl font-semibold tracking-tight text-stone-900 tabular-nums">{value}</p>
          </div>
          <span className="flex h-10 w-10 items-center justify-center rounded-xl text-white shadow-sm" style={{ background: accent }}>
            <Icon name={icon} className="w-5 h-5" />
          </span>
        </div>
        <p className="mt-3 text-xs text-stone-500">{sub}</p>
      </Card>
    </Link>
  );
}

function OrdersChart({ months }: { months: { key: string; orders: number }[] }) {
  const max = Math.max(1, ...months.map((m) => m.orders));
  const ticks = [max, Math.ceil(max / 2), 0];
  return (
    <div className="flex gap-3">
      <div className="flex h-56 flex-col justify-between pb-6 text-right text-[11px] tabular-nums text-stone-400">
        {ticks.map((t, idx) => (
          <span key={`${t}-${idx}`}>{t}</span>
        ))}
      </div>
      <div className="relative flex-1">
        <div className="pointer-events-none absolute inset-x-0 top-0 flex flex-col justify-between" style={{ height: "calc(14rem - 1.5rem)" }}>
          {ticks.map((_, idx) => (
            <span key={idx} className="border-t border-dashed border-stone-200" />
          ))}
        </div>
        <div className="relative flex h-56 items-end gap-2 sm:gap-4">
          {months.map((m, i) => {
            const last = i === months.length - 1;
            return (
              <div key={m.key} className="group flex h-full flex-1 flex-col items-center justify-end">
                <div className="relative flex w-full flex-1 items-end justify-center">
                  <div
                    className={`w-full max-w-[56px] rounded-t-md transition-colors ${last ? "bg-[#b90064]" : "bg-pink-200 group-hover:bg-pink-300"}`}
                    style={{ height: `${Math.max(m.orders ? 4 : 0, (m.orders / max) * 100)}%` }}
                  />
                  <div className="pointer-events-none absolute -top-2 left-1/2 z-10 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-md bg-stone-900 px-2 py-1 text-[11px] text-white opacity-0 shadow transition-opacity group-hover:opacity-100">
                    {m.orders} order{m.orders === 1 ? "" : "s"}
                  </div>
                </div>
                <span className={`mt-2 h-4 text-[11px] ${last ? "font-semibold text-stone-900" : "text-stone-400"}`}>{monthLabel(m.key)}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ─── Dashboard ──────────────────────────────────────────────────────────── */

export default function DashboardSection() {
  const router = useRouter();
  const { config } = useSiteConfig();
  const { orders } = useOrders();

  const s = useMemo(() => {
    const activeOrders = orders.filter((o) => o.status !== "Cancelled");
    const open = orders.filter((o) => OPEN_STATUSES.has(o.status));
    const delivered = orders.filter((o) => o.status === "Delivered");
    const products = config.products;
    const liveCount = products.filter((p) => p.active !== false).length;
    const hiddenCount = products.length - liveCount;
    const pinnedCount = products.filter((p) => p.featured).length;

    // Order count for the 6 months ending at the latest order month.
    const latest = activeOrders.map((o) => monthKey(o.date)).sort().at(-1) ?? new Date().toISOString().slice(0, 7);
    const [y, m] = latest.split("-").map(Number);
    const months = Array.from({ length: 6 }, (_, i) => {
      const d = new Date(y, m - 1 - (5 - i), 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      const inMonth = activeOrders.filter((o) => monthKey(o.date) === key);
      return { key, orders: inMonth.length };
    });
    const thisMonth = months[5];
    const prevMonth = months[4];
    const change = prevMonth.orders ? ((thisMonth.orders - prevMonth.orders) / prevMonth.orders) * 100 : null;

    const byStatus = ORDER_STATUSES.map((st) => ({ status: st, count: orders.filter((o) => o.status === st).length }));

    const topProducts = [...products]
      .filter((p) => (p.sold ?? 0) > 0)
      .sort((a, b) => (b.sold ?? 0) - (a.sold ?? 0))
      .slice(0, 5)
      .map((p) => ({ p, units: p.sold ?? 0 }));

    const recent = [...orders].sort((a, b) => `${b.date} ${b.time}`.localeCompare(`${a.date} ${a.time}`)).slice(0, 6);

    return {
      totalOrders: orders.length,
      deliveredCount: delivered.length,
      open,
      productCount: products.length,
      liveCount,
      hiddenCount,
      pinnedCount,
      months,
      thisMonth,
      change,
      byStatus,
      topProducts,
      recent,
    };
  }, [orders, config.products]);

  const today = new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" });

  return (
    <div className="space-y-6">
      {/* Welcome banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#5c0631] via-[#9b0d55] to-[#d41e74] px-6 py-7 text-white shadow-lg shadow-pink-950/15 sm:px-8 sm:py-8">
        {/* Ambient glow & decorative accents */}
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.14]"
          style={{
            backgroundImage: "radial-gradient(circle at 1px 1px, rgba(255,255,255,0.85) 1px, transparent 0)",
            backgroundSize: "24px 24px",
          }}
        />
        <div className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full bg-pink-300/25 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-fuchsia-400/20 blur-3xl" />
        <div className="pointer-events-none absolute -right-12 -bottom-20 h-64 w-64 rounded-full border border-white/15" />
        <div className="pointer-events-none absolute -right-4 -bottom-12 h-44 w-44 rounded-full border border-white/20" />
        <div className="pointer-events-none absolute right-20 -top-10 h-32 w-32 rounded-full bg-white/10" />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/40 to-transparent" />

        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-4">
            {/* Eyebrow chips */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-medium text-white/95 ring-1 ring-white/20 backdrop-blur-sm">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-300 shadow-[0_0_8px_rgba(110,231,183,0.9)]" />
                Store live
              </span>
              <span className="inline-flex items-center rounded-full bg-black/15 px-3 py-1 text-xs font-medium text-white/85 ring-1 ring-white/15 backdrop-blur-sm">
                {today}
              </span>
            </div>

            {/* Logo badge + heading */}
            <div className="flex flex-wrap items-center gap-4">
              {(config.brand.logoImage || config.brand.logoEmoji) && (
                <div className="flex h-14 shrink-0 items-center justify-center rounded-2xl bg-white px-3.5 py-2 shadow-lg shadow-black/15 ring-1 ring-white/60">
                  <BrandLogo brand={config.brand} blend className="h-10 w-auto object-contain" />
                </div>
              )}
              <div className="min-w-0">
                <h1 className="text-2xl font-bold tracking-tight text-white drop-shadow-sm sm:text-3xl">
                  {config.brand.name} dashboard
                </h1>
                <p className="mt-1 max-w-xl text-sm text-pink-100/90">
                  {s.open.length > 0
                    ? `You have ${s.open.length} open order${s.open.length === 1 ? "" : "s"} and ${s.productCount} product${s.productCount === 1 ? "" : "s"} in your store.`
                    : `All orders are fulfilled. ${s.productCount} product${s.productCount === 1 ? "" : "s"} in your store.`}
                </p>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap items-center gap-2.5 lg:shrink-0">
            <Link
              href={sectionHref("orders")}
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-white px-5 text-sm font-semibold text-[#8e084b] shadow-lg shadow-black/15 transition-all hover:-translate-y-0.5 hover:bg-pink-50"
            >
              <Icon name="plus" className="w-4 h-4" /> New order
            </Link>
            <Link
              href={sectionHref("products")}
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-white/15 px-4 text-sm font-semibold text-white ring-1 ring-white/30 backdrop-blur-md transition-all hover:-translate-y-0.5 hover:bg-white/25"
            >
              <Icon name="products" className="w-4 h-4" /> Add product
            </Link>
            <a
              href="/"
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-black/15 px-4 text-sm font-semibold text-white ring-1 ring-white/25 backdrop-blur-md transition-all hover:-translate-y-0.5 hover:bg-black/25"
            >
              <Icon name="external" className="w-4 h-4" /> View store
            </a>
          </div>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi
          label="Total orders"
          value={String(s.totalOrders)}
          sub={`${s.deliveredCount} delivered`}
          icon="orders"
          href={sectionHref("orders")}
          accent="#b90064"
        />
        <Kpi
          label="Open orders"
          value={String(s.open.length)}
          sub="Pending, paid or processing"
          icon="alert"
          href={sectionHref("orders")}
          accent="#0ea5e9"
        />
        <Kpi
          label="Total products"
          value={String(s.productCount)}
          sub={`${s.liveCount} live · ${s.hiddenCount} hidden`}
          icon="products"
          href={sectionHref("products")}
          accent="#10b981"
        />
        <Kpi
          label="Pinned products"
          value={String(s.pinnedCount)}
          sub="Featured on home page"
          icon="check"
          href={sectionHref("products")}
          accent="#8b5cf6"
        />
      </div>

      {/* Orders chart + pipeline */}
      <div className="grid gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-stone-100 px-5 py-4">
            <div>
              <h3 className="text-sm font-semibold text-stone-900">Orders</h3>
              <p className="mt-0.5 text-xs text-stone-500">Last 6 months, up to {monthLabel(s.thisMonth.key)}</p>
            </div>
            <div className="text-right">
              <p className="text-xl font-semibold tabular-nums text-stone-900">
                {s.thisMonth.orders} order{s.thisMonth.orders === 1 ? "" : "s"}
              </p>
              <p className="text-xs text-stone-500">
                {s.change === null ? (
                  "This month"
                ) : (
                  <span className={s.change >= 0 ? "font-semibold text-emerald-600" : "font-semibold text-rose-600"}>
                    {s.change >= 0 ? "▲" : "▼"} {Math.abs(s.change).toFixed(0)}% vs last month
                  </span>
                )}
              </p>
            </div>
          </div>
          <div className="px-5 pb-4 pt-8">
            <OrdersChart months={s.months} />
          </div>
        </Card>

        <Card>
          <CardHeader title="Order pipeline" description={`${orders.length} orders by status`} />
          <div className="space-y-5 p-5">
            <div className="flex h-3 overflow-hidden rounded-full bg-stone-100">
              {s.byStatus
                .filter((b) => b.count > 0)
                .map((b) => (
                  <div
                    key={b.status}
                    title={`${b.status}: ${b.count}`}
                    style={{ width: `${(b.count / Math.max(1, orders.length)) * 100}%`, background: STATUS_COLOR[b.status] }}
                    className="border-r-2 border-white last:border-r-0"
                  />
                ))}
            </div>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-3">
              {s.byStatus.map((b) => (
                <li key={b.status} className="flex items-center justify-between rounded-lg bg-stone-50 px-3 py-2">
                  <span className="flex items-center gap-2 text-sm text-stone-700">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ background: STATUS_COLOR[b.status] }} />
                    {b.status}
                  </span>
                  <span className="text-sm font-semibold tabular-nums text-stone-900">{b.count}</span>
                </li>
              ))}
            </ul>
          </div>
        </Card>
      </div>

      {/* Recent orders */}
      <div>
        <Card>
          <CardHeader
            title="Recent orders"
            actions={
              <Link href={sectionHref("orders")} className="text-xs font-semibold text-[#b90064] hover:underline">
                View all orders
              </Link>
            }
          />
          {s.recent.length === 0 ? (
            <EmptyState icon="orders" title="No orders yet" body="Orders you add will show up here." />
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="border-b border-stone-100 text-left text-xs text-stone-500">
                    <th className="px-5 py-2.5 font-medium">Customer</th>
                    <th className="hidden px-5 py-2.5 font-medium md:table-cell">Items</th>
                    <th className="hidden px-5 py-2.5 font-medium sm:table-cell">Date</th>
                    <th className="px-5 py-2.5 text-right font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {s.recent.map((o) => (
                    <tr
                      key={o.id}
                      onClick={() => router.push(`/admin/orders/${o.id}`)}
                      className="group cursor-pointer hover:bg-stone-50"
                    >
                      <td className="px-5 py-3">
                        <Link
                          href={`/admin/orders/${o.id}`}
                          onClick={(e) => e.stopPropagation()}
                          className="flex items-center gap-3"
                        >
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-pink-50 text-xs font-semibold text-[#b90064]">
                            {initials(o.customer)}
                          </span>
                          <span className="min-w-0">
                            <span className="block truncate font-medium text-stone-900 group-hover:text-[#b90064]">{o.customer}</span>
                            <span className="block font-mono text-xs text-stone-400">{o.id}</span>
                          </span>
                        </Link>
                      </td>
                      <td className="hidden max-w-[20rem] px-5 py-3 md:table-cell">
                        <span className="block truncate text-stone-600">{o.items || "—"}</span>
                      </td>
                      <td className="hidden whitespace-nowrap px-5 py-3 text-stone-600 sm:table-cell">{formatDate(o.date)}</td>
                      <td className="px-5 py-3 text-right">
                        <Badge tone={STATUS_TONE[o.status] ?? "neutral"} dot>
                          {o.status}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>

      {/* Best sellers */}
      <div>
        <Card>
          <CardHeader title="Best sellers" description="By units sold" />
          {s.topProducts.length === 0 ? (
            <EmptyState icon="products" title="No sales yet" />
          ) : (
            <ul className="divide-y divide-stone-100">
              {s.topProducts.map(({ p, units }, i) => (
                <li key={p.id} className="flex items-center gap-4 px-5 py-3">
                  <span className="w-5 text-center text-sm font-semibold text-stone-400">{i + 1}</span>
                  {p.image ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img src={p.image} alt="" className="h-11 w-11 rounded-lg border border-stone-100 object-cover" />
                  ) : (
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-stone-100 bg-stone-50 text-xs text-stone-400">
                      —
                    </span>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-stone-900">{p.name}</p>
                    <div className="mt-1.5 h-1.5 rounded-full bg-stone-100">
                      <div className="h-1.5 rounded-full bg-[#b90064]" style={{ width: `${(units / s.topProducts[0].units) * 100}%` }} />
                    </div>
                  </div>
                  <div className="w-24 text-right">
                    <p className="text-sm font-semibold tabular-nums text-stone-900">{units.toLocaleString("en-IN")} sold</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
