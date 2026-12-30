"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import PageLoader from "../../components/PageLoader";
import type { Product } from "../../data/siteData";
import { apiProductToFrontend, contentApi, productsApi, sectionPayloadFromConfig, type ProductPayload } from "../../lib/api";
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
  Pagination,
  SearchInput,
  Select,
  useToast,
} from "../_components/ui";
import { formatMoney } from "../_lib/store";

type ProductDraft = {
  id: string | null;
  name: string;
  category: string;
  image: string;
  imagePublicId: string;
  badge: string;
  price: string;
  originalPrice: string;
  sold: string;
  rating: string;
  reviews: string;
  featured: boolean;
  active: boolean;
};

function ProductModal({
  draft,
  categories,
  onSaved,
  onClose,
}: {
  draft: ProductDraft;
  categories: string[];
  onSaved: () => Promise<void>;
  onClose: () => void;
}) {
  const { config } = useSiteConfig();
  const toast = useToast();
  const [form, setForm] = useState<ProductDraft>(draft);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const set = (p: Partial<ProductDraft>) => setForm((prev) => ({ ...prev, ...p }));
  const num = (v: string) => (v.trim() === "" ? NaN : Number(v));

  const save = async () => {
    setError(null);
    if (!form.name.trim()) return setError("Name is required.");
    const price = num(form.price);
    if (!(price > 0)) return setError("Enter a price greater than 0.");
    const original = num(form.originalPrice);

    const payload: ProductPayload = {
      name: form.name.trim(),
      type: form.category.trim() || "Mixed",
      price,
      oldPrice: Number.isFinite(original) && original > price ? original : null,
      image: form.image.trim(),
      imagePublicId: form.imagePublicId || "",
      badge: form.badge.trim(),
      sold: Math.max(0, Math.floor(num(form.sold) || 0)),
      rating: Math.min(5, Math.max(0, num(form.rating) || 0)),
      reviews: Math.max(0, Math.floor(num(form.reviews) || 0)),
      featured: form.featured,
      active: form.active,
    };

    setSaving(true);
    try {
      if (form.id == null) {
        await productsApi.create(payload);
        toast(`“${payload.name}” added`);
      } else {
        await productsApi.update(form.id, payload);
        toast(`“${payload.name}” saved`);
      }
      await onSaved();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save product");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open
      onClose={onClose}
      size="lg"
      title={form.id == null ? "Add product" : "Edit product"}
      footer={
        <>
          <Button onClick={onClose} disabled={saving}>Cancel</Button>
          <Button variant="primary" disabled={saving} onClick={() => void save()}>
            {saving ? "Saving…" : form.id == null ? "Add product" : "Save changes"}
          </Button>
        </>
      }
    >
      <div className="space-y-5">
        <ImageField
          label="Product image"
          value={form.image}
          onChange={(image) => set({ image })}
          onUploaded={(res) => set({ image: res.url, imagePublicId: res.publicId })}
        />
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Name *" className="sm:col-span-2">
            <Input value={form.name} onChange={(e) => set({ name: e.target.value })} autoFocus />
          </Field>
          <Field label="Type / Category">
            <Input list="admin-categories" value={form.category} onChange={(e) => set({ category: e.target.value })} />
            <datalist id="admin-categories">
              {categories.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
          </Field>
          <Field label="Badge" hint="Optional, e.g. Bestseller, New, Sale">
            <Input value={form.badge} onChange={(e) => set({ badge: e.target.value })} />
          </Field>
          <Field label={`Price (${config.pricing.currencySymbol}) *`}>
            <Input type="number" min={0} value={form.price} onChange={(e) => set({ price: e.target.value })} />
          </Field>
          <Field label={`Old / Compare-at price (${config.pricing.currencySymbol})`} hint="Shown struck through if higher">
            <Input type="number" min={0} value={form.originalPrice} onChange={(e) => set({ originalPrice: e.target.value })} />
          </Field>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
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
        <div className="flex flex-wrap gap-6 rounded-lg border border-stone-200 bg-stone-50/60 px-4 py-3 text-sm">
          <label className="flex cursor-pointer items-center gap-2 font-medium text-stone-700">
            <input
              type="checkbox"
              checked={form.featured}
              onChange={(e) => set({ featured: e.target.checked })}
              className="h-4 w-4 rounded border-stone-300 text-[#b90064] focus:ring-[#b90064]"
            />
            Featured / Pinned on home page
          </label>
          <label className="flex cursor-pointer items-center gap-2 font-medium text-stone-700">
            <input
              type="checkbox"
              checked={form.active}
              onChange={(e) => set({ active: e.target.checked })}
              className="h-4 w-4 rounded border-stone-300 text-[#b90064] focus:ring-[#b90064]"
            />
            Visible in shop (active)
          </label>
        </div>
        {error && <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>}
      </div>
    </Modal>
  );
}

export default function ProductsSection() {
  const { config, patchConfig, reloadFromApi } = useSiteConfig();
  const toast = useToast();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [visibilityFilter, setVisibilityFilter] = useState<"all" | "hidden" | "pinned">("all");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [togglingPrice, setTogglingPrice] = useState(false);
  const [editing, setEditing] = useState<ProductDraft | null>(null);
  const sym = config.pricing.currencySymbol;

  const loadProducts = useCallback(async () => {
    setError(null);
    try {
      const res = await productsApi.adminList();
      setProducts(res.data.map(apiProductToFrontend));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load products");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    productsApi
      .adminList()
      .then((res) => {
        if (!active) return;
        setProducts(res.data.map(apiProductToFrontend));
        setError(null);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : "Failed to load products");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSaved = async () => {
    await loadProducts();
    await reloadFromApi();
  };

  const categories = useMemo(() => [...new Set(products.map((p) => p.category))].sort(), [products]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      if (category !== "All" && p.category !== category) return false;
      if (visibilityFilter === "hidden" && p.active !== false) return false;
      if (visibilityFilter === "pinned" && !p.featured) return false;
      return !q || p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q);
    });
  }, [products, query, category, visibilityFilter]);

  const totalPages = Math.max(1, Math.ceil(visible.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const startIndex = visible.length === 0 ? 0 : (safePage - 1) * pageSize;
  const paginated = useMemo(
    () => visible.slice(startIndex, startIndex + pageSize),
    [visible, startIndex, pageSize],
  );

  const openNew = () =>
    setEditing({
      id: null,
      name: "",
      category: categories[0] ?? "Roses",
      image: "",
      imagePublicId: "",
      badge: "",
      price: "",
      originalPrice: "",
      sold: "0",
      rating: "4.8",
      reviews: "0",
      featured: false,
      active: true,
    });

  const openEdit = (p: Product) =>
    setEditing({
      id: String(p.id),
      name: p.name,
      category: p.category,
      image: p.image,
      imagePublicId: p.imagePublicId ?? "",
      badge: p.badge ?? "",
      price: String(p.price),
      originalPrice: p.originalPrice ? String(p.originalPrice) : "",
      sold: String(p.sold ?? 0),
      rating: String(p.rating ?? 4.8),
      reviews: String(p.reviews ?? 0),
      featured: Boolean(p.featured),
      active: p.active !== false,
    });

  const togglePinned = async (p: Product) => {
    const nextFeatured = !p.featured;
    try {
      await productsApi.update(String(p.id), { featured: nextFeatured });
      setProducts((list) => list.map((x) => (x.id === p.id ? { ...x, featured: nextFeatured } : x)));
      await reloadFromApi();
      toast(nextFeatured ? `“${p.name}” pinned to Featured` : `“${p.name}” unpinned`);
    } catch (err) {
      toast(err instanceof Error ? err.message : "Could not update pin status", "error");
    }
  };

  const remove = async (p: Product) => {
    if (!confirm(`Delete “${p.name}”? It will be removed from the database immediately.`)) return;
    try {
      await productsApi.remove(String(p.id));
      toast(`“${p.name}” deleted`);
      await handleSaved();
    } catch (err) {
      toast(err instanceof Error ? err.message : "Delete failed", "error");
    }
  };

  const toggleShowPrice = async () => {
    const nextValue = config.pricing.showPrice === false;
    const nextConfig = {
      ...config,
      pricing: { ...config.pricing, showPrice: nextValue },
    };
    setTogglingPrice(true);
    try {
      patchConfig({ pricing: nextConfig.pricing });
      await contentApi.updateSection("brand", sectionPayloadFromConfig("brand", nextConfig));
      await contentApi.publish();
      toast(nextValue ? "Prices shown on storefront" : "Prices hidden on storefront");
    } catch (err) {
      patchConfig({ pricing: config.pricing });
      toast(err instanceof Error ? err.message : "Could not update price visibility", "error");
    } finally {
      setTogglingPrice(false);
    }
  };

  const removeAll = async () => {
    if (!confirm(`Delete ALL ${products.length} products from MongoDB? This cannot be undone.`)) return;
    try {
      const res = await productsApi.removeAll();
      toast(`Deleted ${res.deletedCount} product(s)`);
      await handleSaved();
    } catch (err) {
      toast(err instanceof Error ? err.message : "Could not delete products", "error");
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Products"
        description={`${products.length} products in MongoDB. Changes go live on the storefront immediately.`}
        actions={
          <>
            {products.length > 0 && (
              <Button variant="danger" icon="trash" onClick={() => void removeAll()}>
                Delete all
              </Button>
            )}
            <Button variant="primary" icon="plus" onClick={openNew}>
              Add product
            </Button>
          </>
        }
      />

      {error && <p className="rounded-lg bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>}

      <Card>
        <div className="flex flex-col gap-3 border-b border-stone-100 p-4 md:flex-row md:items-center">
          <SearchInput
            value={query}
            onChange={(val) => {
              setQuery(val);
              setPage(1);
            }}
            placeholder="Search products…"
            className="md:flex-1"
          />
          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-lg border border-stone-200 bg-stone-50 px-3 text-xs font-medium text-stone-700 hover:bg-stone-100">
              <input
                type="checkbox"
                checked={config.pricing.showPrice !== false}
                disabled={togglingPrice}
                onChange={() => void toggleShowPrice()}
                className="h-3.5 w-3.5 rounded border-stone-300 text-[#b90064] focus:ring-[#b90064]"
              />
              Show prices
            </label>
            <Select
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                setPage(1);
              }}
              className="md:w-44"
              aria-label="Category"
            >
              <option value="All">All categories</option>
              {categories.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </Select>
            <Select
              value={visibilityFilter}
              onChange={(e) => {
                setVisibilityFilter(e.target.value as typeof visibilityFilter);
                setPage(1);
              }}
              className="md:w-40"
              aria-label="Filter"
            >
              <option value="all">All products</option>
              <option value="pinned">Pinned only</option>
              <option value="hidden">Hidden only</option>
            </Select>
          </div>
        </div>

        {loading ? (
          <PageLoader size="inline" label="Loading products…" />
        ) : visible.length === 0 ? (
          <EmptyState
            icon="products"
            title={products.length ? "No products match" : "No products yet"}
            body={products.length ? "Try a different search or filter." : "Add your first product to save it in MongoDB."}
            action={!products.length && <Button variant="primary" icon="plus" onClick={openNew}>Add product</Button>}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="border-b border-stone-100 text-left text-xs font-medium text-stone-500">
                  <th className="px-4 py-3 font-medium">Product</th>
                  <th className="hidden px-4 py-3 font-medium sm:table-cell">Type</th>
                  <th className="px-4 py-3 text-right font-medium">Price</th>
                  <th className="hidden px-4 py-3 font-medium md:table-cell">Visibility</th>
                  <th className="w-32 px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {paginated.map((p) => (
                    <tr key={p.id} className={`hover:bg-stone-50/70 ${p.active === false ? "opacity-60" : ""}`}>
                      <td className="px-4 py-3">
                        <button type="button" onClick={() => openEdit(p)} className="flex items-center gap-3 text-left">
                          {p.image ? (
                            /* eslint-disable-next-line @next/next/no-img-element */
                            <img src={p.image} alt="" className="h-11 w-11 shrink-0 rounded-lg border border-stone-100 object-cover" />
                          ) : (
                            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-stone-100 bg-stone-50 text-xs text-stone-400">
                              —
                            </span>
                          )}
                          <span className="min-w-0">
                            <span className="block truncate font-medium text-stone-900 hover:text-[#b90064]">{p.name}</span>
                            <span className="flex items-center gap-1.5 text-xs text-stone-500">
                              {p.badge && <span>{p.badge}</span>}
                              {p.featured && <Badge tone="pink">Pinned</Badge>}
                            </span>
                          </span>
                        </button>
                      </td>
                      <td className="hidden px-4 py-3 sm:table-cell">
                        <Badge>{p.category}</Badge>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right tabular-nums">
                        <span className="font-semibold text-stone-900">{formatMoney(p.price, sym)}</span>
                        {p.originalPrice ? (
                          <span className="block text-xs text-stone-400 line-through">
                            {formatMoney(p.originalPrice, sym)}
                          </span>
                        ) : null}
                      </td>
                      <td className="hidden px-4 py-3 md:table-cell">
                        <Badge tone={p.active === false ? "neutral" : "green"}>
                          {p.active === false ? "Hidden" : "Live"}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => void togglePinned(p)}
                            title={p.featured ? "Unpin from Featured Bouquets" : "Pin to Featured Bouquets"}
                            aria-label={p.featured ? `Unpin ${p.name}` : `Pin ${p.name}`}
                            className={`inline-flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
                              p.featured
                                ? "bg-pink-50 text-[#b90064] hover:bg-pink-100"
                                : "text-stone-400 hover:bg-stone-100 hover:text-stone-800"
                            }`}
                          >
                            <svg className="w-4 h-4" viewBox="0 0 24 24" fill={p.featured ? "currentColor" : "none"} stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                              <path d="M12 17v5M9 10.76a2 2 0 01-1.11 1.79l-1.78.9A2 2 0 005 15.24V16a1 1 0 001 1h12a1 1 0 001-1v-.76a2 2 0 00-1.11-1.79l-1.78-.9A2 2 0 0115 10.76V7a1 1 0 011-1 2 2 0 000-4H8a2 2 0 000 4 1 1 0 011 1z" />
                            </svg>
                          </button>
                          <IconButton icon="edit" label={`Edit ${p.name}`} onClick={() => openEdit(p)} />
                          <IconButton icon="trash" label={`Delete ${p.name}`} tone="danger" onClick={() => void remove(p)} />
                        </div>
                      </td>
                    </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <Pagination
          total={visible.length}
          page={safePage}
          pageSize={pageSize}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
          itemLabel="product"
        />
      </Card>

      {editing && (
        <ProductModal
          key={editing.id ?? "new"}
          draft={editing}
          categories={categories}
          onSaved={handleSaved}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  );
}
