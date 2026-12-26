"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import PageLoader from "../../../components/PageLoader";
import { useSiteConfig } from "../../../site/SiteConfigProvider";
import { sectionHref } from "../../_components/AdminShell";
import { Badge, Button, Card, CardHeader, EmptyState, Field, Icon, Input, Select, Textarea, useToast } from "../../_components/ui";
import { ORDER_STATUSES, STATUS_TONE, formatDate, formatMoney, useOrders } from "../../_lib/store";
import type { MockOrder } from "../../types";

const TIMELINE = ["Pending", "Paid", "Processing", "Shipped", "Delivered"];

export default function OrderDetailsClient({ id }: { id: string }) {
  const { config } = useSiteConfig();
  const { orders, loaded, updateOrder, removeOrder } = useOrders();
  const toast = useToast();
  const router = useRouter();
  const sym = config.pricing.currencySymbol;

  const saved = orders.find((o) => o.id === id) ?? null;
  // Unsaved edits; null means the form shows the stored order.
  const [draft, setDraft] = useState<MockOrder | null>(null);
  const form = draft ?? saved;

  if (!loaded) {
    return <PageLoader size="inline" label="Loading order…" />;
  }

  if (!saved || !form) {
    return (
      <Card>
        <EmptyState
          icon="orders"
          title="Order not found"
          body={`There's no order with ID ${id} in the database.`}
          action={
            <Link href={sectionHref("orders")} className="text-sm font-semibold text-[#b90064] hover:underline">
              Back to orders
            </Link>
          }
        />
      </Card>
    );
  }

  const dirty = draft !== null && JSON.stringify(draft) !== JSON.stringify(saved);
  const set = (p: Partial<MockOrder>) => setDraft({ ...form, ...p });
  const hasLines = form.lineItems?.length > 0;
  const stepIndex = TIMELINE.indexOf(form.status);

  const save = () => {
    updateOrder(id, form);
    setDraft(null);
    toast(`Order ${id} saved`);
  };

  const remove = () => {
    if (!confirm(`Delete order ${id}? This can't be undone.`)) return;
    removeOrder(id);
    toast(`Order ${id} deleted`);
    router.push(sectionHref("orders"));
  };

  return (
    <div className="space-y-6 print:space-y-4">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <Link
            href={sectionHref("orders")}
            className="mb-2 inline-flex items-center gap-1 text-sm font-medium text-stone-500 hover:text-stone-900 print:hidden"
          >
            <Icon name="chevronLeft" className="w-4 h-4" /> Orders
          </Link>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-mono text-2xl font-semibold tracking-tight text-stone-900">{saved.id}</h1>
            <Badge tone={STATUS_TONE[saved.status] ?? "neutral"} dot>
              {saved.status}
            </Badge>
            <Badge>{saved.type}</Badge>
          </div>
          <p className="mt-1 text-sm text-stone-500">
            Placed {formatDate(saved.date)} at {saved.time || "—"}
          </p>
        </div>
        <div className="flex flex-wrap gap-2 print:hidden">
          <Button icon="printer" onClick={() => window.print()}>
            Print
          </Button>
          <Button variant="danger" icon="trash" onClick={remove}>
            Delete
          </Button>
          <Button variant="primary" icon="check" onClick={save} disabled={!dirty}>
            Save changes
          </Button>
        </div>
      </div>

      {dirty && (
        <div className="flex items-center justify-between gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-2.5 text-sm text-amber-800 print:hidden">
          You have unsaved changes.
          <button type="button" onClick={() => setDraft(null)} className="font-semibold hover:underline">
            Discard
          </button>
        </div>
      )}

      {form.status !== "Cancelled" && (
        <Card className="px-5 py-4 print:hidden">
          <ol className="flex items-center">
            {TIMELINE.map((s, i) => {
              const done = stepIndex >= i;
              return (
                <li key={s} className="flex flex-1 items-center last:flex-none">
                  <button
                    type="button"
                    onClick={() => set({ status: s })}
                    className="flex flex-col items-center gap-1.5"
                    title={`Mark as ${s}`}
                  >
                    <span
                      className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold ${
                        done ? "bg-[#b90064] text-white" : "bg-stone-100 text-stone-400"
                      }`}
                    >
                      {done ? <Icon name="check" className="w-3.5 h-3.5" /> : i + 1}
                    </span>
                    <span className={`text-xs ${done ? "font-medium text-stone-900" : "text-stone-400"}`}>{s}</span>
                  </button>
                  {i < TIMELINE.length - 1 && <span className={`mx-2 mb-5 h-0.5 flex-1 ${stepIndex > i ? "bg-[#b90064]" : "bg-stone-200"}`} />}
                </li>
              );
            })}
          </ol>
        </Card>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader title="Items" />
            {hasLines ? (
              <ul className="divide-y divide-stone-100">
                {form.lineItems.map((li, i) => {
                  const product = config.products.find((p) => p.id === li.productId);
                  return (
                    <li key={i} className="flex items-center gap-4 px-5 py-3">
                      {product ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={product.image} alt="" className="h-12 w-12 rounded-lg border border-stone-100 object-cover" />
                      ) : (
                        <span className="flex h-12 w-12 items-center justify-center rounded-lg bg-stone-100 text-stone-400">
                          <Icon name="products" className="w-5 h-5" />
                        </span>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-medium text-stone-900">{li.productName}</p>
                        <p className="text-xs text-stone-500">
                          {formatMoney(li.price, sym)} × {li.quantity}
                        </p>
                      </div>
                      <span className="font-semibold tabular-nums">{formatMoney(li.price * li.quantity, sym)}</span>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <div className="p-5">
                <Field label="Items description" hint="This order was recorded without individual products.">
                  <Textarea rows={3} value={form.items} onChange={(e) => set({ items: e.target.value })} />
                </Field>
              </div>
            )}
            <div className="flex items-center justify-between border-t border-stone-100 bg-stone-50/60 px-5 py-3">
              <span className="text-sm font-semibold text-stone-700">Total</span>
              {hasLines ? (
                <span className="text-lg font-semibold tabular-nums">{formatMoney(form.total, sym)}</span>
              ) : (
                <div className="flex items-center gap-1">
                  <span className="text-stone-500">{sym}</span>
                  <Input
                    type="number"
                    min={0}
                    value={form.total}
                    onChange={(e) => set({ total: Number(e.target.value) || 0 })}
                    className="!w-32 text-right font-semibold"
                  />
                </div>
              )}
            </div>
          </Card>

          <Card>
            <CardHeader title="Delivery" />
            <div className="grid gap-4 p-5 sm:grid-cols-2">
              <Field label="Address" className="sm:col-span-2">
                <Textarea rows={3} value={form.address} onChange={(e) => set({ address: e.target.value })} />
              </Field>
              <Field label="Date">
                <Input type="date" value={form.date} onChange={(e) => set({ date: e.target.value })} />
              </Field>
              <Field label="Time">
                <Input type="time" value={form.time} onChange={(e) => set({ time: e.target.value })} />
              </Field>
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader title="Status" />
            <div className="space-y-4 p-5">
              <Field label="Order status">
                <Select value={form.status} onChange={(e) => set({ status: e.target.value })}>
                  {ORDER_STATUSES.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </Select>
              </Field>
              <Field label="Source">
                <Select value={form.type} onChange={(e) => set({ type: e.target.value as MockOrder["type"] })}>
                  <option>Manual</option>
                  <option>Enquiry</option>
                </Select>
              </Field>
            </div>
          </Card>

          <Card>
            <CardHeader title="Customer" />
            <div className="space-y-4 p-5">
              <Field label="Name">
                <Input value={form.customer} onChange={(e) => set({ customer: e.target.value })} />
              </Field>
              <Field label="Email">
                <Input type="email" value={form.email} onChange={(e) => set({ email: e.target.value })} />
              </Field>
              <Field label="Phone">
                <Input value={form.phone} onChange={(e) => set({ phone: e.target.value })} />
              </Field>
              <div className="flex gap-3 text-sm print:hidden">
                {form.email && (
                  <a href={`mailto:${form.email}`} className="font-semibold text-[#b90064] hover:underline">
                    Email
                  </a>
                )}
                {form.phone && (
                  <a href={`tel:${form.phone.replace(/\s/g, "")}`} className="font-semibold text-[#b90064] hover:underline">
                    Call
                  </a>
                )}
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
