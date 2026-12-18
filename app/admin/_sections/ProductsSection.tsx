"use client";

import { useMemo, useState } from "react";
import type { Product } from "../../data/siteData";
import { useSiteConfig } from "../../site/SiteConfigProvider";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Field,
  IconButton,
  ImageField,
  Input,
  Modal,
  PageHeader,
  SearchInput,
  Select,
  useToast,
} from "../_components/ui";
import { LOW_STOCK, displayPrice, formatMoney, stockState, toStoredPrice } from "../_lib/store";

const DEFAULT_IMAGE = "https://images.unsplash.com/photo-1561181286-d3fee7d55364?w=500&h=500&fit=crop&q=80";

/** Form state uses display prices (what customers see). */
type ProductDraft = {
  id: number | null;
  name: string;
  category: string;
  image: string;
  badge: string;
  price: string;
  originalPrice: string;
  stock: string;
  sold: string;
  rating: string;
  reviews: string;
};

function ProductModal({
  draft,
  categories,
  onClose,
}: {
  draft: ProductDraft;
  categories: string[];
  onClose: () => void;
}) {
  const { config, patchConfig } = useSiteConfig();
  const toast = useToast();
  const [form, setForm] = useState<ProductDraft>(draft);
  const [error, setError] = useState<string | null>(null);

  const set = (p: Partial<ProductDraft>) => setForm({ ...form, ...p });
  const num = (v: string) => (v.trim() === "" ? NaN : Number(v));

  const save = () => {
    if (!form.name.trim()) return setError("Name is required.");
    const price = num(form.price);
    if (!(price > 0)) return setError("Enter a price greater than 0.");
    const original = num(form.originalPrice);

    const base: Omit<Product, "id"> = {
      name: form.name.trim(),
      category: form.category.trim() || "Uncategorized",
      image: form.image.trim() || DEFAULT_IMAGE,
      badge: form.badge.trim() || undefined,
      price: toStoredPrice(price, config.pricing),
      originalPrice: original > price ? toStoredPrice(original, config.pricing) : undefined,
      stock: Math.max(0, Math.floor(num(form.stock) || 0)),
      sold: Math.max(0, Math.floor(num(form.sold) || 0)),
      rating: Math.min(5, Math.max(0, num(form.rating) || 0)),
      reviews: Math.max(0, Math.floor(num(form.reviews) || 0)),
    };

    if (form.id == null) {
      const id = Math.max(0, ...config.products.map((p) => p.id)) + 1;
      patchConfig({ products: [...config.products, { ...base, id }] });
      toast(`“${base.name}” added`);
    } else {
      patchConfig({ products: config.products.map((p) => (p.id === form.id ? { ...p, ...base, id: p.id } : p)) });
      toast(`“${base.name}” saved`);
    }
    onClose();
  };

  return (
    <Modal
      open
      onClose={onClose}
      size="lg"
      title={form.id == null ? "Add product" : "Edit product"}
      footer={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button variant="primary" onClick={save}>
            {form.id == null ? "Add product" : "Save changes"}
          </Button>
        </>
      }
    >
      <div className="space-y-5">
        <ImageField label="Image" value={form.image} onChange={(image) => set({ image })} />
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Name *" className="sm:col-span-2">
            <Input value={form.name} onChange={(e) => set({ name: e.target.value })} autoFocus />
          </Field>
          <Field label="Category">
            <Input list="admin-categories" value={form.category} onChange={(e) => set({ category: e.target.value })} />
            <datalist id="admin-categories">
              {categories.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
          </Field>
          <Field label="Badge" hint="Optional, e.g. Bestseller">
            <Input value={form.badge} onChange={(e) => set({ badge: e.target.value })} />
          </Field>
          <Field label={`Price (${config.pricing.currencySymbol}) *`}>
            <Input type="number" min={0} value={form.price} onChange={(e) => set({ price: e.target.value })} />
          </Field>
          <Field label={`Compare-at price (${config.pricing.currencySymbol})`} hint="Shown struck through if higher">
            <Input type="number" min={0} value={form.originalPrice} onChange={(e) => set({ originalPrice: e.target.value })} />
          </Field>
        </div>
        <div className="grid gap-3 sm:grid-cols-4">
          <Field label="In stock">
            <Input type="number" min={0} value={form.stock} onChange={(e) => set({ stock: e.target.value })} />
          </Field>
          <Field label="Sold">
            <Input type="number" min={0} value={form.sold} onChange={(e) => set({ sold: e.target.value })} />
          </Field>
          <Field label="Rating (0–5)">
            <Input type="number" min={0} max={5} step={0.1} value={form.rating} onChange={(e) => set({ rating: e.target.value })} />
          </Field>
          <Field label="Reviews">
            <Input type="number" min={0} value={form.reviews} onChange={(e) => set({ reviews: e.target.value })} />
          </Field>
        </div>
        {error && <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>}
      </div>
    </Modal>
  );
}

export default function ProductsSection() {
  const { config, patchConfig } = useSiteConfig();
  const toast = useToast();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [stockFilter, setStockFilter] = useState<"all" | "low" | "out">("all");
  const [editing, setEditing] = useState<ProductDraft | null>(null);
  const sym = config.pricing.currencySymbol;

  const categories = useMemo(() => [...new Set(config.products.map((p) => p.category))].sort(), [config.products]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return config.products.filter((p) => {
      if (category !== "All" && p.category !== category) return false;
      const s = p.stock ?? 0;
      if (stockFilter === "low" && !(s > 0 && s <= LOW_STOCK)) return false;
      if (stockFilter === "out" && s > 0) return false;
      return !q || p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q);
    });
  }, [config.products, query, category, stockFilter]);

  const openNew = () =>
    setEditing({
      id: null,
      name: "",
      category: categories[0] ?? "Roses",
      image: DEFAULT_IMAGE,
      badge: "",
      price: "",
      originalPrice: "",
      stock: "50",
      sold: "0",
      rating: "4.8",
      reviews: "0",
    });

  const openEdit = (p: Product) =>
    setEditing({
      id: p.id,
      name: p.name,
      category: p.category,
      image: p.image,
      badge: p.badge ?? "",
      price: String(displayPrice(p, config.pricing)),
      originalPrice: p.originalPrice ? String(displayPrice({ price: p.originalPrice }, config.pricing)) : "",
      stock: String(p.stock ?? 0),
      sold: String(p.sold ?? 0),
      rating: String(p.rating ?? 0),
      reviews: String(p.reviews ?? 0),
    });

  const remove = (p: Product) => {
    if (!confirm(`Delete “${p.name}”? It will be removed from the storefront.`)) return;
    patchConfig({ products: config.products.filter((x) => x.id !== p.id) });
    toast(`“${p.name}” deleted`);
  };

  const adjustStock = (p: Product, delta: number) =>
    patchConfig({ products: config.products.map((x) => (x.id === p.id ? { ...x, stock: Math.max(0, (x.stock ?? 0) + delta) } : x)) });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Products"
        description={`${config.products.length} products in your catalogue. Changes show on the storefront straight away.`}
        actions={
          <Button variant="primary" icon="plus" onClick={openNew}>
            Add product
          </Button>
        }
      />

      <Card>
        <div className="flex flex-col gap-3 border-b border-stone-100 p-4 md:flex-row md:items-center">
          <SearchInput value={query} onChange={setQuery} placeholder="Search products…" className="md:flex-1" />
          <div className="flex gap-2">
            <Select value={category} onChange={(e) => setCategory(e.target.value)} className="md:w-44" aria-label="Category">
              <option value="All">All categories</option>
              {categories.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </Select>
            <Select
              value={stockFilter}
              onChange={(e) => setStockFilter(e.target.value as typeof stockFilter)}
              className="md:w-40"
              aria-label="Stock"
            >
              <option value="all">Any stock</option>
              <option value="low">Low stock</option>
              <option value="out">Out of stock</option>
            </Select>
          </div>
        </div>

        {visible.length === 0 ? (
          <EmptyState
            icon="products"
            title={config.products.length ? "No products match" : "No products yet"}
            body={config.products.length ? "Try a different search or filter." : "Add your first product to the catalogue."}
            action={!config.products.length && <Button variant="primary" icon="plus" onClick={openNew}>Add product</Button>}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="border-b border-stone-100 text-left text-xs font-medium text-stone-500">
                  <th className="px-4 py-3 font-medium">Product</th>
                  <th className="hidden px-4 py-3 font-medium sm:table-cell">Category</th>
                  <th className="px-4 py-3 text-right font-medium">Price</th>
                  <th className="px-4 py-3 font-medium">Stock</th>
                  <th className="hidden px-4 py-3 text-right font-medium md:table-cell">Sold</th>
                  <th className="w-24 px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {visible.map((p) => {
                  const s = stockState(p.stock);
                  return (
                    <tr key={p.id} className="hover:bg-stone-50/70">
                      <td className="px-4 py-3">
                        <button type="button" onClick={() => openEdit(p)} className="flex items-center gap-3 text-left">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={p.image} alt="" className="h-11 w-11 shrink-0 rounded-lg border border-stone-100 object-cover" />
                          <span className="min-w-0">
                            <span className="block truncate font-medium text-stone-900 hover:text-[#b90064]">{p.name}</span>
                            {p.badge && <span className="text-xs text-stone-500">{p.badge}</span>}
                          </span>
                        </button>
                      </td>
                      <td className="hidden px-4 py-3 sm:table-cell">
                        <Badge>{p.category}</Badge>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right tabular-nums">
                        <span className="font-semibold text-stone-900">{formatMoney(displayPrice(p, config.pricing), sym)}</span>
                        {p.originalPrice ? (
                          <span className="block text-xs text-stone-400 line-through">
                            {formatMoney(displayPrice({ price: p.originalPrice }, config.pricing), sym)}
                          </span>
                        ) : null}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          <IconButton icon="arrowDown" label="Decrease stock" onClick={() => adjustStock(p, -1)} disabled={(p.stock ?? 0) <= 0} />
                          <span className="w-8 text-center font-semibold tabular-nums">{p.stock ?? 0}</span>
                          <IconButton icon="arrowUp" label="Increase stock" onClick={() => adjustStock(p, 1)} />
                          <span className="ml-1 hidden lg:inline">
                            <Badge tone={s.tone} dot>
                              {s.label}
                            </Badge>
                          </span>
                        </div>
                      </td>
                      <td className="hidden px-4 py-3 text-right tabular-nums text-stone-600 md:table-cell">{p.sold ?? 0}</td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-1">
                          <IconButton icon="edit" label={`Edit ${p.name}`} onClick={() => openEdit(p)} />
                          <IconButton icon="trash" label={`Delete ${p.name}`} tone="danger" onClick={() => remove(p)} />
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        <div className="border-t border-stone-100 px-4 py-3 text-xs text-stone-500">
          Showing {visible.length} of {config.products.length} products · Low stock means {LOW_STOCK} or fewer
        </div>
      </Card>

      {editing && (
        <ProductModal key={editing.id ?? "new"} draft={editing} categories={categories} onClose={() => setEditing(null)} />
      )}
    </div>
  );
}
