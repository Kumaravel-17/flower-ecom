"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from "react";
import type { Product } from "../../data/siteData";
import type { SitePricing } from "../../site/siteConfig";
import type { BadgeTone } from "../_components/ui";
import type { MockCustomer, MockOrder } from "../types";

export const ORDERS_KEY = "florenza-admin-mock-orders-v1";
export const CUSTOMERS_KEY = "florenza-admin-mock-customers-v1";

export const ORDER_STATUSES = ["Pending", "Paid", "Processing", "Shipped", "Delivered", "Cancelled"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const STATUS_TONE: Record<string, BadgeTone> = {
  Pending: "amber",
  Paid: "violet",
  Processing: "blue",
  Shipped: "pink",
  Delivered: "green",
  Cancelled: "red",
};

/** Orders still waiting on the shop to act. */
export const OPEN_STATUSES = new Set(["Pending", "Paid", "Processing"]);

export const LOW_STOCK = 10;

const DEFAULT_ORDERS: MockOrder[] = [
  { id: "FS-1024", customer: "Priya Mehta", email: "priya@example.com", phone: "+91 98765 43210", address: "Apt 402, Sunrise Towers, Mumbai, MH 400001", items: "Rose Bliss × 1", lineItems: [], total: 4149, status: "Shipped", date: "2026-05-02", time: "14:30", type: "Enquiry" },
  { id: "FS-1025", customer: "Anjali Sharma", email: "anjali@example.com", phone: "+91 91234 56789", address: "Flat 12B, Green Park, New Delhi, DL 110016", items: "Pastel Dream × 2", lineItems: [], total: 9958, status: "Processing", date: "2026-05-03", time: "10:15", type: "Manual" },
  { id: "FS-1026", customer: "Kavya Nair", email: "kavya@example.com", phone: "+91 88888 77777", address: "77 Orchid St, Indiranagar, Bengaluru, KA 560038", items: "Seasonal mix", lineItems: [], total: 2899, status: "Paid", date: "2026-05-04", time: "18:45", type: "Enquiry" },
];

const DEFAULT_CUSTOMERS: MockCustomer[] = [
  { id: "c1", name: "Priya Mehta", email: "priya@example.com", city: "Mumbai", orders: 4 },
  { id: "c2", name: "Anjali Sharma", email: "anjali@example.com", city: "Delhi", orders: 2 },
  { id: "c3", name: "Kavya Nair", email: "kavya@example.com", city: "Bengaluru", orders: 6 },
];

function useStoredList<T>(key: string, fallback: T[]) {
  const [items, setItems] = useState<T[]>(fallback);
  const [loaded, setLoaded] = useState(false);

  // localStorage only exists in the browser, so it is read after mount.
  useEffect(() => {
    try {
      const raw = localStorage.getItem(key);
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (raw) setItems(JSON.parse(raw) as T[]);
    } catch {
      /* ignore corrupt storage */
    }
    setLoaded(true);
  }, [key]);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(key, JSON.stringify(items));
    } catch {
      /* quota */
    }
  }, [key, items, loaded]);

  return [items, setItems, loaded] as const;
}

type AdminData = {
  orders: MockOrder[];
  ordersLoaded: boolean;
  setOrders: Dispatch<SetStateAction<MockOrder[]>>;
  customers: MockCustomer[];
  customersLoaded: boolean;
  setCustomers: Dispatch<SetStateAction<MockCustomer[]>>;
};

const AdminDataContext = createContext<AdminData | null>(null);

/** One shared copy of orders and customers for every admin screen. */
export function AdminDataProvider({ children }: { children: ReactNode }) {
  const [orders, setOrders, ordersLoaded] = useStoredList<MockOrder>(ORDERS_KEY, DEFAULT_ORDERS);
  const [customers, setCustomers, customersLoaded] = useStoredList<MockCustomer>(CUSTOMERS_KEY, DEFAULT_CUSTOMERS);
  const value = useMemo(
    () => ({ orders, ordersLoaded, setOrders, customers, customersLoaded, setCustomers }),
    [orders, ordersLoaded, setOrders, customers, customersLoaded, setCustomers]
  );
  return <AdminDataContext.Provider value={value}>{children}</AdminDataContext.Provider>;
}

function useAdminData() {
  const ctx = useContext(AdminDataContext);
  if (!ctx) throw new Error("useAdminData must be used inside AdminDataProvider");
  return ctx;
}

export function useOrders() {
  const { orders, ordersLoaded: loaded, setOrders } = useAdminData();

  const updateOrder = useCallback(
    (id: string, partial: Partial<MockOrder>) => setOrders((list) => list.map((o) => (o.id === id ? { ...o, ...partial } : o))),
    [setOrders]
  );
  const removeOrder = useCallback((id: string) => setOrders((list) => list.filter((o) => o.id !== id)), [setOrders]);
  const addOrder = useCallback((order: MockOrder) => setOrders((list) => [order, ...list]), [setOrders]);

  return { orders, loaded, setOrders, updateOrder, removeOrder, addOrder };
}

export function useCustomers() {
  const { customers, customersLoaded: loaded, setCustomers } = useAdminData();

  const upsertCustomer = useCallback(
    (c: MockCustomer) =>
      setCustomers((list) => (list.some((x) => x.id === c.id) ? list.map((x) => (x.id === c.id ? c : x)) : [...list, c])),
    [setCustomers]
  );
  const removeCustomer = useCallback((id: string) => setCustomers((list) => list.filter((c) => c.id !== id)), [setCustomers]);

  return { customers, loaded, setCustomers, upsertCustomer, removeCustomer };
}

/* ─── Helpers ────────────────────────────────────────────────────────────── */

/** Products are stored in a base unit; the storefront multiplies for display. */
export function displayPrice(p: Pick<Product, "price">, pricing: SitePricing) {
  return Math.round(p.price * (pricing.multiplyFromStoredPrice || 1));
}

export function toStoredPrice(display: number, pricing: SitePricing) {
  const m = pricing.multiplyFromStoredPrice || 1;
  return Math.round((display / m) * 100) / 100;
}

export function formatMoney(n: number, symbol = "₹") {
  return `${symbol}${Math.round(n).toLocaleString("en-IN")}`;
}

export function formatDate(date: string) {
  if (!date) return "—";
  const d = new Date(`${date}T00:00:00`);
  if (Number.isNaN(d.getTime())) return date;
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

export function nextOrderId(orders: MockOrder[]) {
  const max = orders.reduce((m, o) => {
    const n = Number(o.id.replace(/\D/g, ""));
    return Number.isFinite(n) && n > m ? n : m;
  }, 1000);
  return `FS-${max + 1}`;
}

export function initials(name: string) {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase())
      .join("") || "?"
  );
}

export function stockState(stock: number | undefined): { label: string; tone: BadgeTone } {
  const s = stock ?? 0;
  if (s <= 0) return { label: "Out of stock", tone: "red" };
  if (s <= LOW_STOCK) return { label: "Low stock", tone: "amber" };
  return { label: "In stock", tone: "green" };
}
