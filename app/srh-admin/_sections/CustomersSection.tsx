"use client";

import { useMemo, useState } from "react";
import { useSiteConfig } from "../../site/SiteConfigProvider";
import {
  Button,
  Card,
  EmptyState,
  Field,
  IconButton,
  Input,
  Modal,
  PageHeader,
  SearchInput,
  useToast,
} from "../_components/ui";
import { formatDate, formatMoney, initials, useCustomers, useOrders } from "../_lib/store";
import type { MockCustomer, MockOrder } from "../types";

function belongsTo(o: MockOrder, c: MockCustomer) {
  const email = c.email.trim().toLowerCase();
  if (email && o.email?.trim().toLowerCase() === email) return true;
  return o.customer.trim().toLowerCase() === c.name.trim().toLowerCase();
}

function CustomerModal({ customer, onClose }: { customer: MockCustomer; onClose: () => void }) {
  const { customers, upsertCustomer } = useCustomers();
  const toast = useToast();
  const [form, setForm] = useState(customer);
  const [error, setError] = useState<string | null>(null);
  const isNew = !customers.some((c) => c.id === customer.id);

  const save = () => {
    if (!form.name.trim()) return setError("Name is required.");
    if (form.email && !/^\S+@\S+\.\S+$/.test(form.email)) return setError("Enter a valid email address.");
    upsertCustomer({ ...form, name: form.name.trim(), email: form.email.trim(), city: form.city.trim() });
    toast(isNew ? `${form.name} added` : `${form.name} saved`);
    onClose();
  };

  return (
    <Modal
      open
      onClose={onClose}
      title={isNew ? "Add customer" : "Edit customer"}
      footer={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button variant="primary" onClick={save}>
            {isNew ? "Add customer" : "Save changes"}
          </Button>
        </>
      }
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Name *" className="sm:col-span-2">
          <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} autoFocus />
        </Field>
        <Field label="Email" className="sm:col-span-2">
          <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        </Field>
        <Field label="City">
          <Input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
        </Field>
        <Field label="Previous orders" hint="Orders placed before this admin was used">
          <Input
            type="number"
            min={0}
            value={form.orders}
            onChange={(e) => setForm({ ...form, orders: Math.max(0, Number(e.target.value) || 0) })}
          />
        </Field>
        {error && <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700 sm:col-span-2">{error}</p>}
      </div>
    </Modal>
  );
}

export default function CustomersSection() {
  const { config } = useSiteConfig();
  const { customers, removeCustomer } = useCustomers();
  const { orders } = useOrders();
  const toast = useToast();
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<MockCustomer | null>(null);
  const sym = config.pricing.currencySymbol;

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return customers
      .filter((c) => !q || [c.name, c.email, c.city].some((f) => f.toLowerCase().includes(q)))
      .map((c) => {
        const theirs = orders.filter((o) => belongsTo(o, c) && o.status !== "Cancelled");
        const last = theirs.map((o) => o.date).sort().at(-1);
        return { c, spent: theirs.reduce((s, o) => s + o.total, 0), last };
      })
      .sort((a, b) => b.spent - a.spent);
  }, [customers, orders, query]);

  const remove = (c: MockCustomer) => {
    if (!confirm(`Remove ${c.name} from customers? Their orders are kept.`)) return;
    removeCustomer(c.id);
    toast(`${c.name} removed`);
  };

  const openNew = () => setEditing({ id: `c${Date.now()}`, name: "", email: "", city: "", orders: 0 });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Customers"
        description="People who have ordered from you. Spend is calculated from their orders."
        actions={
          <Button variant="primary" icon="plus" onClick={openNew}>
            Add customer
          </Button>
        }
      />

      <Card>
        <div className="border-b border-stone-100 p-4">
          <SearchInput value={query} onChange={setQuery} placeholder="Search name, email, city…" className="md:max-w-sm" />
        </div>

        {rows.length === 0 ? (
          <EmptyState
            icon="customers"
            title={customers.length ? "No customers match" : "No customers yet"}
            body={customers.length ? "Try a different search." : "Customers are added automatically when you create orders."}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="border-b border-stone-100 text-left text-xs font-medium text-stone-500">
                  <th className="px-4 py-3 font-medium">Customer</th>
                  <th className="hidden px-4 py-3 font-medium sm:table-cell">City</th>
                  <th className="px-4 py-3 text-right font-medium">Orders</th>
                  <th className="hidden px-4 py-3 text-right font-medium md:table-cell">Spent</th>
                  <th className="hidden px-4 py-3 font-medium lg:table-cell">Last order</th>
                  <th className="w-24 px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {rows.map(({ c, spent, last }) => (
                  <tr key={c.id} className="hover:bg-stone-50/70">
                    <td className="px-4 py-3">
                      <button type="button" onClick={() => setEditing(c)} className="flex items-center gap-3 text-left">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-pink-50 text-xs font-semibold text-[#b90064]">
                          {initials(c.name)}
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate font-medium text-stone-900 hover:text-[#b90064]">{c.name}</span>
                          <span className="block truncate text-xs text-stone-500">{c.email || "No email"}</span>
                        </span>
                      </button>
                    </td>
                    <td className="hidden px-4 py-3 text-stone-600 sm:table-cell">{c.city || "—"}</td>
                    <td className="px-4 py-3 text-right font-semibold tabular-nums">{c.orders}</td>
                    <td className="hidden px-4 py-3 text-right tabular-nums md:table-cell">{spent ? formatMoney(spent, sym) : "—"}</td>
                    <td className="hidden px-4 py-3 text-stone-600 lg:table-cell">{last ? formatDate(last) : "—"}</td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1">
                        <IconButton icon="edit" label={`Edit ${c.name}`} onClick={() => setEditing(c)} />
                        <IconButton icon="trash" label={`Remove ${c.name}`} tone="danger" onClick={() => remove(c)} />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <div className="border-t border-stone-100 px-4 py-3 text-xs text-stone-500">
          {rows.length} of {customers.length} customers
        </div>
      </Card>

      {editing && <CustomerModal key={editing.id} customer={editing} onClose={() => setEditing(null)} />}
    </div>
  );
}
