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
import { ordersApi, type ApiOrder } from "../../lib/api";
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

const mapApiOrder = (o: ApiOrder): MockOrder => ({
  id: o.orderNumber,
  _id: o._id,
  customer: o.customer,
  email: o.email || "",
  phone: o.phone || "",
  address: o.address || "",
  giftNote: o.giftNote || "",
  items: o.items || "",
  lineItems: (o.lineItems || []).map((li) => ({
    productId: li.productId || "",
    productName: li.productName,
    quantity: li.quantity,
    price: li.price,
    image: li.image,
    size: li.size,
  })),
  subtotal: o.subtotal,
  shipping: o.shipping,
  tax: o.tax,
  total: o.total,
  status: o.status,
  date: o.date,
  time: o.time,
  type: o.type,
});

function useStoredList<T>(key: string, fallback: T[]) {
  const [items, setItems] = useState<T[]>(fallback);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(key);
      if (raw) {
        const parsed = JSON.parse(raw) as T[];
        queueMicrotask(() => setItems(parsed));
      }
    } catch {
      /* ignore corrupt storage */
    }
    queueMicrotask(() => setLoaded(true));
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
  reloadOrders: () => Promise<void>;
  customers: MockCustomer[];
  customersLoaded: boolean;
  setCustomers: Dispatch<SetStateAction<MockCustomer[]>>;
};

const AdminDataContext = createContext<AdminData | null>(null);

/** Shared live orders (MongoDB) and customers for every admin screen. */
export function AdminDataProvider({ children }: { children: ReactNode }) {
  const [orders, setOrders] = useState<MockOrder[]>([]);
  const [ordersLoaded, setOrdersLoaded] = useState(false);
  const [customers, setCustomers, customersLoaded] = useStoredList<MockCustomer>(CUSTOMERS_KEY, []);

  const reloadOrders = useCallback(async () => {
    try {
      const res = await ordersApi.adminList();
      setOrders(res.data.map(mapApiOrder));
    } catch {
      /* ignore when unauthenticated */
    } finally {
      setOrdersLoaded(true);
    }
  }, []);

  useEffect(() => {
    void reloadOrders();
  }, [reloadOrders]);

  const value = useMemo(
    () => ({ orders, ordersLoaded, setOrders, reloadOrders, customers, customersLoaded, setCustomers }),
    [orders, ordersLoaded, reloadOrders, customers, customersLoaded, setCustomers]
  );
  return <AdminDataContext.Provider value={value}>{children}</AdminDataContext.Provider>;
}

function useAdminData() {
  const ctx = useContext(AdminDataContext);
  if (!ctx) throw new Error("useAdminData must be used inside AdminDataProvider");
  return ctx;
}

export function useOrders() {
  const { orders, ordersLoaded: loaded, setOrders, reloadOrders } = useAdminData();

  const updateOrder = useCallback(
    (id: string, partial: Partial<MockOrder>) => {
      setOrders((list) => list.map((o) => (o.id === id ? { ...o, ...partial } : o)));
      void ordersApi
        .update(id, {
          status: partial.status,
          customer: partial.customer,
          email: partial.email,
          phone: partial.phone,
          address: partial.address,
          giftNote: partial.giftNote,
          date: partial.date,
          time: partial.time,
          type: partial.type,
        })
        .catch(() => {
          void reloadOrders();
        });
    },
    [setOrders, reloadOrders]
  );

  const removeOrder = useCallback(
    (id: string) => {
      setOrders((list) => list.filter((o) => o.id !== id));
      void ordersApi.remove(id).catch(() => {
        void reloadOrders();
      });
    },
    [setOrders, reloadOrders]
  );

  const addOrder = useCallback(
    async (order: MockOrder) => {
      const res = await ordersApi.create({
        customer: order.customer,
        email: order.email,
        phone: order.phone,
        address: order.address,
        giftNote: order.giftNote,
        lineItems: order.lineItems.map((li) => ({
          productId: String(li.productId),
          productName: li.productName,
          image: li.image,
          size: li.size,
          quantity: li.quantity,
          price: li.price,
        })),
        shipping: order.shipping ?? 0,
        tax: order.tax ?? 0,
        status: order.status,
        type: order.type,
        date: order.date,
        time: order.time,
      });
      const saved = mapApiOrder(res.data);
      setOrders((list) => [saved, ...list]);
      return saved;
    },
    [setOrders]
  );

  return { orders, loaded, setOrders, reloadOrders, updateOrder, removeOrder, addOrder };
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

/** API products store display price directly; fallback defaults multiply for display. */
export function displayPrice(p: Pick<Product, "price" | "fromApi">, pricing: SitePricing) {
  return p.fromApi ? Math.round(p.price) : Math.round(p.price * (pricing.multiplyFromStoredPrice || 1));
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
