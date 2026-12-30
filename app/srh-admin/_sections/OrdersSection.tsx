"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { useSiteConfig } from "../../site/SiteConfigProvider";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Field,
  IconButton,
  Input,
  Modal,
  PageHeader,
  Pagination,
  SearchInput,
  Select,
  Textarea,
  useToast,
} from "../_components/ui";
import {
  ORDER_STATUSES,
  STATUS_TONE,
  displayPrice,
  formatDate,
  formatMoney,
  initials,
  nextOrderId,
  useCustomers,
  useOrders,
} from "../_lib/store";
import type { MockOrder, OrderItem } from "../types";

type Draft = {
  customer: string;
  email: string;
  phone: string;
  address: string;
  status: string;
  type: MockOrder["type"];
  date: string;
  time: string;
  lineItems: OrderItem[];
};

function emptyDraft(): Draft {
  const now = new Date();
  return {
    customer: "",
    email: "",
    phone: "",
    address: "",
    status: "Pending",
    type: "Manual",
    date: now.toISOString().slice(0, 10),
    time: now.toTimeString().slice(0, 5),
    lineItems: [],
  };
}

function NewOrderModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { config, patchConfig } = useSiteConfig();
  const { orders, addOrder } = useOrders();
  const { customers, upsertCustomer } = useCustomers();
  const toast = useToast();
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [pick, setPick] = useState("");
  const [qty, setQty] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const sym = config.pricing.currencySymbol;

  const total = draft.lineItems.reduce((s, li) => s + li.price * li.quantity, 0);
  const set = (p: Partial<Draft>) => setDraft((d) => ({ ...d, ...p }));

  const close = () => {
    setDraft(emptyDraft());
    setError(null);
    onClose();
  };

  const addLine = () => {
    const product = config.products.find((p) => String(p.id) === pick);
    if (!product) return;
    const price = displayPrice(product, config.pricing);
    const existing = draft.lineItems.find((li) => String(li.productId) === String(product.id));
    set({
      lineItems: existing
        ? draft.lineItems.map((li) => (String(li.productId) === String(product.id) ? { ...li, quantity: li.quantity + qty } : li))
        : [...draft.lineItems, { productId: product.id, productName: product.name, quantity: qty, price }],
    });
    setPick("");
    setQty(1);
  };

  const fillFromCustomer = (name: string) => {
    const match = customers.find((c) => c.name.toLowerCase() === name.trim().toLowerCase());
    set(match ? { customer: name, email: draft.email || match.email } : { customer: name });
  };

  const save = async () => {
    if (!draft.customer.trim()) return setError("Customer name is required.");
    if (draft.lineItems.length === 0) return setError("Add at least one product.");

    const order: MockOrder = {
      ...draft,
      id: nextOrderId(orders),
      customer: draft.customer.trim(),
      items: draft.lineItems.map((li) => `${li.productName} × ${li.quantity}`).join(", "),
      total,
    };
    try {
      const saved = await addOrder(order);
      const email = draft.email.trim().toLowerCase();
      const existing = customers.find((c) => (email && c.email.toLowerCase() === email) || c.name.toLowerCase() === order.customer.toLowerCase());
      if (existing) upsertCustomer({ ...existing, orders: existing.orders + 1 });
      else upsertCustomer({ id: `c${Date.now()}`, name: order.customer, email: draft.email.trim(), city: "", orders: 1 });

      toast(`Order ${saved.id} created`);
      close();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save order");
    }
  };

  return (
    <Modal
      open={open}
      onClose={close}
      size="lg"
      title="New order"
      description="Stock and customer order counts update automatically."
      footer={
        <>
          <Button onClick={close}>Cancel</Button>
          <Button variant="primary" onClick={save}>
            Create order
          </Button>
        </>
      }
    >
      <div className="space-y-6">
        <section className="space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-400">Customer</h3>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Name *">
              <Input list="admin-customers" value={draft.customer} onChange={(e) => fillFromCustomer(e.target.value)} autoFocus />
              <datalist id="admin-customers">
                {customers.map((c) => (
                  <option key={c.id} value={c.name} />
                ))}
              </datalist>
            </Field>
            <Field label="Phone">
              <Input value={draft.phone} onChange={(e) => set({ phone: e.target.value })} />
            </Field>
            <Field label="Email" className="sm:col-span-2">
              <Input type="email" value={draft.email} onChange={(e) => set({ email: e.target.value })} />
            </Field>
            <Field label="Delivery address" className="sm:col-span-2">
              <Textarea rows={2} value={draft.address} onChange={(e) => set({ address: e.target.value })} />
            </Field>
          </div>
        </section>

        <section className="space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-400">Products</h3>
          <div className="flex flex-wrap items-end gap-2">
            <Field label="Product" className="min-w-[200px] flex-1">
              <Select value={pick} onChange={(e) => setPick(e.target.value)}>
                <option value="">Choose a product…</option>
                {config.products.map((p) => (
                  <option key={p.id} value={String(p.id)}>
                    {p.name} — {formatMoney(displayPrice(p, config.pricing), sym)}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Qty" className="w-20">
              <Input type="number" min={1} value={qty} onChange={(e) => setQty(Math.max(1, Number(e.target.value) || 1))} />
            </Field>
            <Button icon="plus" onClick={addLine} disabled={!pick}>
              Add
            </Button>
          </div>

          {draft.lineItems.length > 0 && (
            <div className="overflow-hidden rounded-lg border border-stone-200">
              <ul className="divide-y divide-stone-100">
                {draft.lineItems.map((li) => (
                  <li key={li.productId} className="flex items-center gap-3 px-4 py-2.5 text-sm">
                    <span className="flex-1 text-stone-800">
                      {li.productName} <span className="text-stone-400">× {li.quantity}</span>
                    </span>
                    <span className="font-medium tabular-nums">{formatMoney(li.price * li.quantity, sym)}</span>
                    <IconButton
                      icon="x"
                      label="Remove item"
                      tone="danger"
                      onClick={() => set({ lineItems: draft.lineItems.filter((x) => x.productId !== li.productId) })}
                    />
                  </li>
                ))}
              </ul>
              <div className="flex justify-between bg-stone-50 px-4 py-2.5 text-sm font-semibold">
                <span>Total</span>
                <span className="tabular-nums">{formatMoney(total, sym)}</span>
              </div>
            </div>
          )}
        </section>

        <section className="grid gap-3 sm:grid-cols-3">
          <Field label="Status">
            <Select value={draft.status} onChange={(e) => set({ status: e.target.value })}>
              {ORDER_STATUSES.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </Select>
          </Field>
          <Field label="Date">
            <Input type="date" value={draft.date} onChange={(e) => set({ date: e.target.value })} />
          </Field>
          <Field label="Time">
            <Input type="time" value={draft.time} onChange={(e) => set({ time: e.target.value })} />
          </Field>
        </section>

        {error && <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>}
      </div>
    </Modal>
  );
}

export default function OrdersSection() {
  const router = useRouter();
  const { config } = useSiteConfig();
  const { orders, reloadOrders, removeOrder } = useOrders();
  const toast = useToast();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<string>("All");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [creating, setCreating] = useState(false);
  const sym = config.pricing.currencySymbol;

  const counts = useMemo(() => {
    const m: Record<string, number> = { All: orders.length };
    for (const s of ORDER_STATUSES) m[s] = orders.filter((o) => o.status === s).length;
    return m;
  }, [orders]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return orders
      .filter((o) => status === "All" || o.status === status)
      .filter(
        (o) =>
          !q ||
          [o.id, o.customer, o.email, o.phone, o.items].some((f) => (f ?? "").toLowerCase().includes(q))
      )
      .sort((a, b) => `${b.date} ${b.time}`.localeCompare(`${a.date} ${a.time}`));
  }, [orders, query, status]);

  const totalPages = Math.max(1, Math.ceil(visible.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const startIndex = visible.length === 0 ? 0 : (safePage - 1) * pageSize;
  const paginated = useMemo(
    () => visible.slice(startIndex, startIndex + pageSize),
    [visible, startIndex, pageSize],
  );

  const remove = (o: MockOrder) => {
    if (!confirm(`Delete order ${o.id} for ${o.customer}? This can't be undone.`)) return;
    removeOrder(o.id);
    toast(`Order ${o.id} deleted`);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Orders"
        description="Live customer bookings & orders stored in MongoDB."
        actions={
          <>
            <Button icon="reset" onClick={() => void reloadOrders()}>
              Refresh
            </Button>
            <Button variant="primary" icon="plus" onClick={() => setCreating(true)}>
              New order
            </Button>
          </>
        }
      />

      <Card>
        <div className="flex flex-col gap-3 border-b border-stone-100 p-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="-mx-1 flex gap-1 overflow-x-auto px-1">
            {["All", ...ORDER_STATUSES].map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => {
                  setStatus(s);
                  setPage(1);
                }}
                className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                  status === s ? "bg-stone-900 text-white" : "text-stone-600 hover:bg-stone-100"
                }`}
              >
                {s}
                <span className={`ml-1.5 text-xs ${status === s ? "text-stone-300" : "text-stone-400"}`}>{counts[s]}</span>
              </button>
            ))}
          </div>
          <SearchInput
            value={query}
            onChange={(val) => {
              setQuery(val);
              setPage(1);
            }}
            placeholder="Search ID, name, email, phone…"
            className="lg:w-72"
          />
        </div>

        {visible.length === 0 ? (
          <EmptyState
            icon="orders"
            title={orders.length ? "No orders match" : "No orders yet"}
            body={orders.length ? "Try a different search or status filter." : "Create your first order to get started."}
          />
        ) : (
          <>
            {/* Mobile cards */}
            <ul className="space-y-3 bg-stone-50/60 p-3 md:hidden">
              {paginated.map((o) => (
                <li
                  key={o.id}
                  onClick={() => router.push(`/srh-admin/orders/${o.id}`)}
                  className="cursor-pointer rounded-2xl border border-stone-200/80 bg-white p-4 shadow-sm transition-all hover:border-pink-200 hover:shadow-md active:scale-[0.99]"
                >
                  {/* Header: avatar + customer + status */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-pink-50 to-pink-100 text-xs font-bold text-[#b90064] ring-1 ring-pink-200/70">
                        {initials(o.customer)}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-stone-900">{o.customer}</p>
                        <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] text-stone-500">
                          <span className="rounded bg-stone-100 px-1.5 py-0.5 font-mono font-semibold text-stone-700">
                            {o.id}
                          </span>
                          <span>·</span>
                          <span>{o.type}</span>
                        </div>
                      </div>
                    </div>
                    <Badge tone={STATUS_TONE[o.status] ?? "neutral"} dot>
                      {o.status}
                    </Badge>
                  </div>

                  {/* Items & meta */}
                  <div className="mt-3 space-y-1.5 rounded-xl border border-stone-100 bg-stone-50/80 px-3 py-2.5">
                    <p className="line-clamp-2 text-xs leading-relaxed text-stone-700">
                      {o.items || "No items listed"}
                    </p>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-stone-500">
                      <span className="inline-flex items-center gap-1">
                        <svg className="h-3.5 w-3.5 text-stone-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                          <rect x="3" y="4" width="18" height="18" rx="2" />
                          <path d="M16 2v4M8 2v4M3 10h18" />
                        </svg>
                        {formatDate(o.date)} · {o.time}
                      </span>
                      {(o.phone || o.email) && (
                        <span className="truncate">{o.phone || o.email}</span>
                      )}
                    </div>
                  </div>

                  {/* Footer: total + actions */}
                  <div className="mt-3 flex items-center justify-between gap-3 border-t border-stone-100 pt-3">
                    <div>
                      <p className="text-[10px] font-medium uppercase tracking-wider text-stone-400">Total</p>
                      <p className="text-base font-bold tabular-nums text-stone-900">{formatMoney(o.total, sym)}</p>
                    </div>
                    <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                      <Link
                        href={`/srh-admin/orders/${o.id}`}
                        className="inline-flex h-8 items-center gap-1 rounded-lg bg-pink-50 px-3 text-xs font-semibold text-[#b90064] ring-1 ring-pink-200/70 transition-colors hover:bg-pink-100"
                      >
                        View
                        <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                          <path d="M9 18l6-6-6-6" />
                        </svg>
                      </Link>
                      <IconButton icon="trash" label="Delete order" tone="danger" onClick={() => remove(o)} />
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            {/* Desktop table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="border-b border-stone-100 text-left text-xs font-medium text-stone-500">
                    <th className="px-4 py-3 font-medium">Order</th>
                    <th className="px-4 py-3 font-medium">Customer</th>
                    <th className="px-4 py-3 font-medium">Items</th>
                    <th className="px-4 py-3 font-medium">Date</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 text-right font-medium">Total</th>
                    <th className="w-24 px-4 py-3" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {paginated.map((o) => (
                    <tr
                      key={o.id}
                      onClick={() => router.push(`/srh-admin/orders/${o.id}`)}
                      className="cursor-pointer transition-colors hover:bg-stone-50/70"
                    >
                      <td className="px-4 py-3">
                        <Link
                          href={`/srh-admin/orders/${o.id}`}
                          onClick={(e) => e.stopPropagation()}
                          className="font-mono text-xs font-semibold text-stone-900 hover:text-[#b90064]"
                        >
                          {o.id}
                        </Link>
                        <p className="text-xs text-stone-400">{o.type}</p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-stone-900">{o.customer}</p>
                        <p className="text-xs text-stone-500">{o.email || o.phone}</p>
                      </td>
                      <td className="max-w-[14rem] px-4 py-3">
                        <p className="truncate text-stone-600" title={o.items}>
                          {o.items || "—"}
                        </p>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-stone-600">
                        {formatDate(o.date)}
                        <p className="text-xs text-stone-400">{o.time}</p>
                      </td>
                      <td className="px-4 py-3">
                        <Badge tone={STATUS_TONE[o.status] ?? "neutral"} dot>
                          {o.status}
                        </Badge>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right font-semibold tabular-nums">{formatMoney(o.total, sym)}</td>
                      <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                        <div className="flex justify-end gap-1">
                          <Link
                            href={`/srh-admin/orders/${o.id}`}
                            aria-label={`View ${o.id}`}
                            title="View"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-stone-400 hover:bg-stone-100 hover:text-stone-800"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={1.75} viewBox="0 0 24 24" aria-hidden>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                            </svg>
                          </Link>
                          <IconButton icon="trash" label="Delete order" tone="danger" onClick={() => remove(o)} />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
        <Pagination
          total={visible.length}
          page={safePage}
          pageSize={pageSize}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
          itemLabel="order"
        />
      </Card>

      <NewOrderModal open={creating} onClose={() => setCreating(false)} />
    </div>
  );
}
