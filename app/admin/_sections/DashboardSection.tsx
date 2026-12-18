"use client";

import Link from "next/link";
import { useMemo } from "react";
import { useSiteConfig } from "../../site/SiteConfigProvider";
import { sectionHref } from "../_components/AdminShell";
import { Badge, Card, CardHeader, EmptyState, Icon, type IconName } from "../_components/ui";
import {
  LOW_STOCK,
  OPEN_STATUSES,
  ORDER_STATUSES,
  STATUS_TONE,
  displayPrice,
  formatDate,
  formatMoney,
  initials,
  useCustomers,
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

const CATEGORY_COLORS = ["#b90064", "#e6007e", "#f472b6", "#fb7185", "#f9a8d4", "#c084fc", "#a8a29e"];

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

function RevenueChart({ months, money }: { months: { key: string; revenue: number; orders: number }[]; money: (n: number) => string }) {
  const max = Math.max(1, ...months.map((m) => m.revenue));
  const ticks = [1, 0.5, 0];
  return (
    <div className="flex gap-3">
      <div className="flex h-56 flex-col justify-between pb-6 text-right text-[11px] tabular-nums text-stone-400">
        {ticks.map((t) => (
          <span key={t}>{money(max * t)}</span>
        ))}
      </div>
      <div className="relative flex-1">
        <div className="pointer-events-none absolute inset-x-0 top-0 flex flex-col justify-between" style={{ height: "calc(14rem - 1.5rem)" }}>
          {ticks.map((t) => (
            <span key={t} className="border-t border-dashed border-stone-200" />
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
                    style={{ height: `${Math.max(m.revenue ? 4 : 0, (m.revenue / max) * 100)}%` }}
                  />
                  <div className="pointer-events-none absolute -top-2 left-1/2 z-10 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-md bg-stone-900 px-2 py-1 text-[11px] text-white opacity-0 shadow transition-opacity group-hover:opacity-100">
                    {money(m.revenue)} · {m.orders} order{m.orders === 1 ? "" : "s"}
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
  const { config } = useSiteConfig();
  const { orders } = useOrders();
  const { customers } = useCustomers();
  const sym = config.pricing.currencySymbol;
  const money = (n: number) => formatMoney(n, sym);

  const s = useMemo(() => {
    const billable = orders.filter((o) => o.status !== "Cancelled");
    const revenue = billable.reduce((t, o) => t + (o.total || 0), 0);
    const open = orders.filter((o) => OPEN_STATUSES.has(o.status));
    const products = config.products;
    const outOfStock = products.filter((p) => (p.stock ?? 0) <= 0);
    const lowStock = products.filter((p) => (p.stock ?? 0) > 0 && (p.stock ?? 0) <= LOW_STOCK);
    const unitsInStock = products.reduce((t, p) => t + (p.stock ?? 0), 0);

    // Revenue for the 6 months ending at the latest order month.
    const latest = billable.map((o) => monthKey(o.date)).sort().at(-1) ?? new Date().toISOString().slice(0, 7);
    const [y, m] = latest.split("-").map(Number);
    const months = Array.from({ length: 6 }, (_, i) => {
      const d = new Date(y, m - 1 - (5 - i), 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      const inMonth = billable.filter((o) => monthKey(o.date) === key);
      return { key, revenue: inMonth.reduce((t, o) => t + o.total, 0), orders: inMonth.length };
    });
    const thisMonth = months[5];
    const prevMonth = months[4];
    const change = prevMonth.revenue ? ((thisMonth.revenue - prevMonth.revenue) / prevMonth.revenue) * 100 : null;

    const byStatus = ORDER_STATUSES.map((st) => ({ status: st, count: orders.filter((o) => o.status === st).length }));

    const topProducts = [...products]
      .filter((p) => (p.sold ?? 0) > 0)
      .sort((a, b) => (b.sold ?? 0) - (a.sold ?? 0))
      .slice(0, 5)
      .map((p) => ({ p, units: p.sold ?? 0, revenue: (p.sold ?? 0) * displayPrice(p, config.pricing) }));

    const catMap = new Map<string, number>();
    for (const p of products) catMap.set(p.category, (catMap.get(p.category) ?? 0) + (p.sold ?? 0) * displayPrice(p, config.pricing));
    let cats = [...catMap.entries()].map(([label, value]) => ({ label, value })).filter((c) => c.value > 0).sort((a, b) => b.value - a.value);
    if (cats.length > 6) {
      const rest = cats.slice(5).reduce((t, c) => t + c.value, 0);
      cats = [...cats.slice(0, 5), { label: "Other", value: rest }];
    }
    const catTotal = cats.reduce((t, c) => t + c.value, 0);

    const recent = [...orders].sort((a, b) => `${b.date} ${b.time}`.localeCompare(`${a.date} ${a.time}`)).slice(0, 6);

    return {
      revenue,
      aov: billable.length ? revenue / billable.length : 0,
      open,
      outOfStock,
      lowStock,
      unitsInStock,
      months,
      thisMonth,
      change,
      byStatus,
      topProducts,
      cats,
      catTotal,
      recent,
    };
  }, [orders, config.products, config.pricing]);

  const today = new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" });
  const alerts = [...s.outOfStock, ...s.lowStock];

  return (
    <div className="space-y-6">
      {/* Welcome banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#b90064] via-[#d1006f] to-[#e6007e] px-6 py-7 text-white shadow-sm sm:px-8">
        <div className="pointer-events-none absolute -right-10 -top-16 h-56 w-56 rounded-full bg-white/10" />
        <div className="pointer-events-none absolute -bottom-20 right-40 h-40 w-40 rounded-full bg-white/10" />
        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-sm font-medium text-white/75">{today}</p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">
              {config.brand.logoEmoji} {config.brand.name} dashboard
            </h1>
            <p className="mt-2 max-w-xl text-sm text-white/80">
              {s.open.length > 0
                ? `You have ${s.open.length} order${s.open.length === 1 ? "" : "s"} waiting to be fulfilled`
                : "All orders are fulfilled"}
              {alerts.length > 0 ? ` and ${alerts.length} product${alerts.length === 1 ? "" : "s"} that need restocking.` : "."}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href={sectionHref("orders")}
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-white px-4 text-sm font-semibold text-[#b90064] shadow-sm hover:bg-pink-50"
            >
              <Icon name="plus" className="w-4 h-4" /> New order
            </Link>
            <Link
              href={sectionHref("products")}
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-white/15 px-4 text-sm font-semibold text-white ring-1 ring-white/30 hover:bg-white/25"
            >
              <Icon name="products" className="w-4 h-4" /> Add product
            </Link>
            <a
              href="/"
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-white/15 px-4 text-sm font-semibold text-white ring-1 ring-white/30 hover:bg-white/25"
            >
              <Icon name="external" className="w-4 h-4" /> View store
            </a>
          </div>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi label="Total revenue" value={money(s.revenue)} sub="All orders except cancelled" icon="rupee" href={sectionHref("orders")} accent="#b90064" />
        <Kpi
          label="Open orders"
          value={String(s.open.length)}
          sub={`${orders.length} orders in total`}
          icon="orders"
          href={sectionHref("orders")}
          accent="#0ea5e9"
        />
        <Kpi label="Avg. order value" value={money(s.aov)} sub={`${customers.length} customers`} icon="customers" href={sectionHref("customers")} accent="#8b5cf6" />
        <Kpi
          label="Stock alerts"
          value={String(alerts.length)}
          sub={`${s.outOfStock.length} out · ${s.lowStock.length} low · ${s.unitsInStock.toLocaleString("en-IN")} units in stock`}
          icon="alert"
          href={sectionHref("products")}
          accent={alerts.length ? "#f59e0b" : "#10b981"}
        />
      </div>

      {/* Revenue + pipeline */}
      <div className="grid gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-stone-100 px-5 py-4">
            <div>
              <h3 className="text-sm font-semibold text-stone-900">Revenue</h3>
              <p className="mt-0.5 text-xs text-stone-500">Last 6 months, up to {monthLabel(s.thisMonth.key)}</p>
            </div>
            <div className="text-right">
              <p className="text-xl font-semibold tabular-nums text-stone-900">{money(s.thisMonth.revenue)}</p>
              <p className="text-xs text-stone-500">
                {s.change === null ? (
                  `${s.thisMonth.orders} orders this month`
                ) : (
                  <span className={s.change >= 0 ? "font-semibold text-emerald-600" : "font-semibold text-rose-600"}>
                    {s.change >= 0 ? "▲" : "▼"} {Math.abs(s.change).toFixed(0)}% vs last month
                  </span>
                )}
              </p>
            </div>
          </div>
          <div className="px-5 pb-4 pt-8">
            <RevenueChart months={s.months} money={money} />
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

      {/* Recent orders + stock */}
      <div className="grid gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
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
                    <th className="px-5 py-2.5 font-medium">Status</th>
                    <th className="px-5 py-2.5 text-right font-medium">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {s.recent.map((o) => (
                    <tr key={o.id} className="group cursor-pointer hover:bg-stone-50">
                      <td className="px-5 py-3">
                        <Link href={`/admin/orders/${o.id}`} className="flex items-center gap-3">
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-pink-50 text-xs font-semibold text-[#b90064]">
                            {initials(o.customer)}
                          </span>
                          <span className="min-w-0">
                            <span className="block truncate font-medium text-stone-900 group-hover:text-[#b90064]">{o.customer}</span>
                            <span className="block font-mono text-xs text-stone-400">{o.id}</span>
                          </span>
                        </Link>
                      </td>
                      <td className="hidden max-w-[16rem] px-5 py-3 md:table-cell">
                        <span className="block truncate text-stone-600">{o.items || "—"}</span>
                      </td>
                      <td className="hidden whitespace-nowrap px-5 py-3 text-stone-600 sm:table-cell">{formatDate(o.date)}</td>
                      <td className="px-5 py-3">
                        <Badge tone={STATUS_TONE[o.status] ?? "neutral"} dot>
                          {o.status}
                        </Badge>
                      </td>
                      <td className="whitespace-nowrap px-5 py-3 text-right font-semibold tabular-nums">{money(o.total)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        <Card>
          <CardHeader
            title="Stock alerts"
            description={`Out of stock or ${LOW_STOCK} units or fewer`}
            actions={
              <Link href={sectionHref("products")} className="text-xs font-semibold text-[#b90064] hover:underline">
                Manage
              </Link>
            }
          />
          {alerts.length === 0 ? (
            <EmptyState icon="check" title="All stocked up" body="No products are low or out of stock." />
          ) : (
            <ul className="divide-y divide-stone-100">
              {alerts.slice(0, 6).map((p) => {
                const out = (p.stock ?? 0) <= 0;
                return (
                  <li key={p.id} className="flex items-center gap-3 px-5 py-2.5">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.image} alt="" className="h-10 w-10 rounded-lg border border-stone-100 object-cover" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-stone-800">{p.name}</p>
                      <p className="text-xs text-stone-400">{p.category}</p>
                    </div>
                    <Badge tone={out ? "red" : "amber"}>{out ? "Out of stock" : `${p.stock} left`}</Badge>
                  </li>
                );
              })}
              {alerts.length > 6 && (
                <li className="px-5 py-3">
                  <Link href={sectionHref("products")} className="text-xs font-semibold text-[#b90064] hover:underline">
                    +{alerts.length - 6} more products need restocking
                  </Link>
                </li>
              )}
            </ul>
          )}
        </Card>
      </div>

      {/* Best sellers + categories */}
      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader title="Best sellers" description="By units sold" />
          {s.topProducts.length === 0 ? (
            <EmptyState icon="products" title="No sales yet" />
          ) : (
            <ul className="divide-y divide-stone-100">
              {s.topProducts.map(({ p, units, revenue }, i) => (
                <li key={p.id} className="flex items-center gap-4 px-5 py-3">
                  <span className="w-5 text-center text-sm font-semibold text-stone-400">{i + 1}</span>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.image} alt="" className="h-11 w-11 rounded-lg border border-stone-100 object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-stone-900">{p.name}</p>
                    <div className="mt-1.5 h-1.5 rounded-full bg-stone-100">
                      <div className="h-1.5 rounded-full bg-[#b90064]" style={{ width: `${(units / s.topProducts[0].units) * 100}%` }} />
                    </div>
                  </div>
                  <div className="w-28 text-right">
                    <p className="text-sm font-semibold tabular-nums text-stone-900">{units.toLocaleString("en-IN")} sold</p>
                    <p className="text-xs tabular-nums text-stone-500">{money(revenue)}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card>
          <CardHeader title="Sales by category" description="Units sold × current price" />
          {s.cats.length === 0 ? (
            <EmptyState icon="dashboard" title="No category sales yet" />
          ) : (
            <div className="space-y-5 p-5">
              <div className="flex h-4 overflow-hidden rounded-full">
                {s.cats.map((c, i) => (
                  <div
                    key={c.label}
                    title={`${c.label}: ${money(c.value)}`}
                    style={{ width: `${(c.value / s.catTotal) * 100}%`, background: CATEGORY_COLORS[i % CATEGORY_COLORS.length] }}
                    className="border-r-2 border-white last:border-r-0"
                  />
                ))}
              </div>
              <ul className="space-y-2.5">
                {s.cats.map((c, i) => (
                  <li key={c.label} className="flex items-center gap-3 text-sm">
                    <span className="h-3 w-3 shrink-0 rounded-sm" style={{ background: CATEGORY_COLORS[i % CATEGORY_COLORS.length] }} />
                    <span className="flex-1 text-stone-700">{c.label}</span>
                    <span className="w-12 text-right tabular-nums text-stone-400">{((c.value / s.catTotal) * 100).toFixed(0)}%</span>
                    <span className="w-28 text-right font-semibold tabular-nums text-stone-900">{money(c.value)}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
