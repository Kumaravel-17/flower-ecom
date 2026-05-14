"use client";

import { useEffect, useRef, useState } from "react";
import type { Feature, NavLink, Occasion, Product, Testimonial } from "../data/siteData";
import type { FooterColumnConfig, TrustBadge } from "../site/siteConfig";
import { useSiteConfig } from "../site/SiteConfigProvider";
import Link from "next/link";
import type { MockOrder, MockCustomer, OrderItem } from "./types";

type AdminSection = "dashboard" | "orders" | "inventory" | "customers" | "site";

const MOCK_ORDERS_KEY = "florenza-admin-mock-orders-v1";
const MOCK_CUSTOMERS_KEY = "florenza-admin-mock-customers-v1";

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

const MOCK_ANALYTICS = {
  revenue: [45000, 52000, 48000, 61000, 58000, 72000, 68000],
  orders: [120, 145, 132, 168, 155, 192, 184],
  conversion: "4.2%",
  avgOrder: "₹3,240",
};

function Field({
  label,
  children,
  className,
}: {
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <label className={className ? `block space-y-1.5 ${className}` : "block space-y-1.5"}>
      <span className="text-xs font-semibold uppercase tracking-wide text-gray-500">{label}</span>
      {children}
    </label>
  );
}

function IconDashboard() {
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.75" viewBox="0 0 24 24" aria-hidden>
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 5a1 1 0 011-1h4a1 1 0 011 1v5H4V5zM14 4h4a1 1 0 011 1v6h-6V4zM4 13h6v7H5a1 1 0 01-1-1v-6zm10 0h6v5a1 1 0 01-1 1h-5v-6z" />
    </svg>
  );
}

function IconOrders() {
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.75" viewBox="0 0 24 24" aria-hidden>
      <path strokeLinecap="round" strokeLinejoin="round" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
    </svg>
  );
}

function IconInventory() {
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.75" viewBox="0 0 24 24" aria-hidden>
      <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
    </svg>
  );
}

function IconCustomers() {
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.75" viewBox="0 0 24 24" aria-hidden>
      <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
    </svg>
  );
}

function IconSiteContent() {
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.75" viewBox="0 0 24 24" aria-hidden>
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h10M4 18h16M15 12l3-3m0 0l3 3m-3-3v10" />
    </svg>
  );
}

export default function AdminClient() {
  const { config, patchConfig, resetToDefaults } = useSiteConfig();
  const [adminSection, setAdminSection] = useState<AdminSection>("dashboard");
  const [mockOrders, setMockOrders] = useState<MockOrder[]>(DEFAULT_ORDERS);
  const [mockCustomers, setMockCustomers] = useState<MockCustomer[]>(DEFAULT_CUSTOMERS);
  const [previewSection, setPreviewSection] = useState<string | null>(null);
  const [isAddingOrder, setIsAddingOrder] = useState(false);
  const [isAddingProduct, setIsAddingProduct] = useState(false);
  const [newProduct, setNewProduct] = useState<Partial<Product>>({
    name: "",
    price: 0,
    category: "Roses",
    image: "https://images.unsplash.com/photo-1561181286-d3fee7d55364?w=500&h=500&fit=crop&q=80",
    rating: 4.8,
    reviews: 0,
    stock: 50,
    sold: 0,
  });
  const [newOrder, setNewOrder] = useState<Partial<MockOrder>>({
    id: "",
    customer: "",
    email: "",
    phone: "",
    address: "",
    items: "",
    lineItems: [],
    total: 0,
    status: "Pending",
    date: new Date().toISOString().slice(0, 10),
    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }),
    type: "Manual",
  });
  const [selectedProduct, setSelectedProduct] = useState<number>(0);
  const [selectedQty, setSelectedQty] = useState<number>(1);
  const [orderSearch, setOrderSearch] = useState("");
  const [editingProductId, setEditingProductId] = useState<number | null>(null);
  const [editingSection, setEditingSection] = useState<string | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    try {
      const o = localStorage.getItem(MOCK_ORDERS_KEY);
      if (o) setMockOrders(JSON.parse(o) as MockOrder[]);
      const c = localStorage.getItem(MOCK_CUSTOMERS_KEY);
      if (c) setMockCustomers(JSON.parse(c) as MockCustomer[]);
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(MOCK_ORDERS_KEY, JSON.stringify(mockOrders));
    } catch {
      /* ignore */
    }
  }, [mockOrders]);

  useEffect(() => {
    try {
      localStorage.setItem(MOCK_CUSTOMERS_KEY, JSON.stringify(mockCustomers));
    } catch {
      /* ignore */
    }
  }, [mockCustomers]);

  const updateProduct = (id: number, partial: Partial<Product>) => {
    patchConfig({
      products: config.products.map((p) => (p.id === id ? { ...p, ...partial } : p)),
    });
  };

  const addProduct = () => {
    const nextId = Math.max(0, ...config.products.map((p) => p.id)) + 1;
    const row: Product = {
      id: nextId,
      name: "New bouquet",
      price: 49.99,
      image: "https://images.unsplash.com/photo-1561181286-d3fee7d55364?w=500&h=500&fit=crop&q=80",
      category: "Roses",
      rating: 4.8,
      reviews: 0,
    };
    patchConfig({ products: [...config.products, row] });
  };

  const removeProduct = (id: number) => {
    patchConfig({ products: config.products.filter((p) => p.id !== id) });
  };

  const updateNav = (idx: number, partial: Partial<NavLink>) => {
    const navLinks = config.navLinks.map((l, i) => (i === idx ? { ...l, ...partial } : l));
    patchConfig({ navLinks });
  };

  const addNav = () => {
    patchConfig({ navLinks: [...config.navLinks, { label: "New", href: "/" }] });
  };

  const removeNav = (idx: number) => {
    patchConfig({ navLinks: config.navLinks.filter((_, i) => i !== idx) });
  };

  const updateOccasion = (idx: number, partial: Partial<Occasion>) => {
    const occasions = config.occasions.map((o, i) => (i === idx ? { ...o, ...partial } : o));
    patchConfig({ occasions });
  };

  const addOccasion = () => {
    patchConfig({
      occasions: [...config.occasions, { icon: "🌸", label: "New occasion", count: "0+ arrangements" }],
    });
  };

  const removeOccasion = (idx: number) => {
    patchConfig({ occasions: config.occasions.filter((_, i) => i !== idx) });
  };

  const updateWhy = (idx: number, partial: Partial<Feature>) => {
    const whyFeatures = config.whyFeatures.map((f, i) => (i === idx ? { ...f, ...partial } : f));
    patchConfig({ whyFeatures });
  };

  const addWhy = () => {
    patchConfig({
      whyFeatures: [...config.whyFeatures, { icon: "✨", title: "New benefit", desc: "Description" }],
    });
  };

  const removeWhy = (idx: number) => {
    patchConfig({ whyFeatures: config.whyFeatures.filter((_, i) => i !== idx) });
  };

  const updateTrust = (idx: number, partial: Partial<TrustBadge>) => {
    const trustBadges = config.trustBadges.map((t, i) => (i === idx ? { ...t, ...partial } : t));
    patchConfig({ trustBadges });
  };

  const updateTestimonial = (idx: number, partial: Partial<Testimonial>) => {
    const testimonials = config.testimonials.map((t, i) => (i === idx ? { ...t, ...partial } : t));
    patchConfig({ testimonials });
  };

  const addTestimonial = () => {
    patchConfig({
      testimonials: [
        ...config.testimonials,
        { name: "Customer", location: "City", text: "Great flowers!", rating: 5, avatar: "C" },
      ],
    });
  };

  const removeTestimonial = (idx: number) => {
    patchConfig({ testimonials: config.testimonials.filter((_, i) => i !== idx) });
  };



  const sidebarBtn = (id: AdminSection, label: string, icon: React.ReactNode) => {
    const active = adminSection === id;
    return (
      <button
        type="button"
        onClick={() => setAdminSection(id)}
        className={`w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition-colors ${active
            ? "bg-pink-100 text-[#b90064] font-semibold shadow-sm"
            : "text-[#5d4d52] hover:bg-pink-50/90 font-medium"
          }`}
      >
        <span className="shrink-0 text-current opacity-90">{icon}</span>
        {label}
      </button>
    );
  };

  return (
    <div className="min-h-screen bg-[#fdf8fa] text-[#1c1b1b]">
      {/* New Order Modal */}
      {isAddingOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl max-w-xl w-full overflow-hidden shadow-2xl border border-pink-100 animate-in fade-in zoom-in duration-200">
            <div className="flex items-center justify-between p-6 border-b border-pink-50 bg-pink-50/30">
              <h3 className="text-xl font-bold text-[#b90064]">Add New Order</h3>
              <button
                type="button"
                onClick={() => setIsAddingOrder(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="p-8 space-y-4 overflow-y-auto max-h-[70vh]">
              <div className="grid grid-cols-2 gap-4">
                <Field label="Customer Name">
                  <input
                    type="text"
                    className="w-full rounded-xl border border-pink-100 bg-[#fcf9f8] px-4 py-2 text-sm"
                    value={newOrder.customer || ""}
                    onChange={(e) => setNewOrder({ ...newOrder, customer: e.target.value })}
                  />
                </Field>
                <Field label="Order ID">
                  <input
                    type="text"
                    className="w-full rounded-xl border border-pink-100 bg-[#fcf9f8] px-4 py-2 text-sm font-mono"
                    placeholder="FS-XXXX"
                    value={newOrder.id || ""}
                    onChange={(e) => setNewOrder({ ...newOrder, id: e.target.value })}
                  />
                </Field>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <Field label="Email">
                  <input
                    type="email"
                    className="w-full rounded-xl border border-pink-100 bg-[#fcf9f8] px-4 py-2 text-sm"
                    value={newOrder.email || ""}
                    onChange={(e) => setNewOrder({ ...newOrder, email: e.target.value })}
                  />
                </Field>
                <Field label="Phone">
                  <input
                    type="text"
                    className="w-full rounded-xl border border-pink-100 bg-[#fcf9f8] px-4 py-2 text-sm"
                    value={newOrder.phone || ""}
                    onChange={(e) => setNewOrder({ ...newOrder, phone: e.target.value })}
                  />
                </Field>
              </div>

              <Field label="Shipping Address">
                <textarea
                  className="w-full rounded-xl border border-pink-100 bg-[#fcf9f8] px-4 py-2 text-sm min-h-[80px]"
                  value={newOrder.address}
                  onChange={(e) => setNewOrder({ ...newOrder, address: e.target.value })}
                />
              </Field>

              <div className="border-t border-pink-50 pt-4 space-y-4">
                <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest">Line Items</h3>
                <div className="flex flex-wrap gap-3 items-end bg-pink-50/30 p-4 rounded-2xl">
                  <div className="flex-1 min-w-[200px]">
                    <Field label="Select Product">
                      <select
                        className="w-full rounded-xl border border-pink-100 bg-white px-4 py-2 text-sm"
                        value={selectedProduct}
                        onChange={(e) => setSelectedProduct(Number(e.target.value))}
                      >
                        <option value={0}>Choose a product...</option>
                        {config.products.map(p => (
                          <option key={p.id} value={p.id}>{p.name} (₹{p.price})</option>
                        ))}
                      </select>
                    </Field>
                  </div>
                  <div className="w-24">
                    <Field label="Qty">
                      <input
                        type="number"
                        min={1}
                        className="w-full rounded-xl border border-pink-100 bg-white px-4 py-2 text-sm"
                        value={selectedQty}
                        onChange={(e) => setSelectedQty(Number(e.target.value) || 1)}
                      />
                    </Field>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (selectedProduct === 0) return;
                      const product = config.products.find(p => p.id === selectedProduct);
                      if (!product) return;
                      const newItem: OrderItem = {
                        productId: product.id,
                        productName: product.name,
                        quantity: selectedQty,
                        price: product.price
                      };
                      const updatedLineItems = [...(newOrder.lineItems || []), newItem];
                      const total = updatedLineItems.reduce((acc, curr) => acc + (curr.price * curr.quantity), 0);
                      const itemsSummary = updatedLineItems.map(li => `${li.productName} × ${li.quantity}`).join(", ");
                      setNewOrder({ ...newOrder, lineItems: updatedLineItems, total, items: itemsSummary });
                      setSelectedProduct(0);
                      setSelectedQty(1);
                    }}
                    className="px-4 py-2 bg-[#b90064] text-white rounded-xl text-sm font-bold hover:bg-[#9c0056]"
                  >
                    Add
                  </button>
                </div>

                {newOrder.lineItems && newOrder.lineItems.length > 0 && (
                  <div className="space-y-2">
                    {newOrder.lineItems.map((item, idx) => (
                      <div key={idx} className="flex items-center justify-between p-3 bg-white border border-pink-100 rounded-xl text-sm">
                        <span>{item.productName} × {item.quantity}</span>
                        <div className="flex items-center gap-4">
                          <span className="font-bold text-[#b90064]">₹{item.price * item.quantity}</span>
                          <button
                            type="button"
                            onClick={() => {
                              const updated = newOrder.lineItems?.filter((_, i) => i !== idx) || [];
                              const total = updated.reduce((acc, curr) => acc + (curr.price * curr.quantity), 0);
                              const itemsSummary = updated.map(li => `${li.productName} × ${li.quantity}`).join(", ");
                              setNewOrder({ ...newOrder, lineItems: updated, total, items: itemsSummary });
                            }}
                            className="text-rose-500 hover:text-rose-700"
                          >
                            ×
                          </button>
                        </div>
                      </div>
                    ))}
                    <div className="flex justify-between p-3 bg-[#b90064] text-white rounded-xl font-bold">
                      <span>Total Amount</span>
                      <span>₹{newOrder.total}</span>
                    </div>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-3 gap-4">
                <Field label="Status">
                  <select
                    className="w-full rounded-xl border border-pink-100 bg-[#fcf9f8] px-4 py-2 text-sm"
                    value={newOrder.status}
                    onChange={(e) => setNewOrder({ ...newOrder, status: e.target.value })}
                  >
                    <option value="Pending">Pending</option>
                    <option value="Paid">Paid</option>
                    <option value="Processing">Processing</option>
                    <option value="Shipped">Shipped</option>
                  </select>
                </Field>
                <Field label="Date">
                  <input
                    type="date"
                    className="w-full rounded-xl border border-pink-100 bg-[#fcf9f8] px-4 py-2 text-sm"
                    value={newOrder.date}
                    onChange={(e) => setNewOrder({ ...newOrder, date: e.target.value })}
                  />
                </Field>
                <Field label="Time">
                  <input
                    type="time"
                    className="w-full rounded-xl border border-pink-100 bg-[#fcf9f8] px-4 py-2 text-sm"
                    value={newOrder.time}
                    onChange={(e) => setNewOrder({ ...newOrder, time: e.target.value })}
                  />
                </Field>
              </div>
            </div>

            <div className="p-6 bg-gray-50 border-t border-gray-100 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setIsAddingOrder(false)}
                className="px-6 py-2.5 border border-gray-300 text-gray-700 rounded-xl text-sm font-semibold hover:bg-gray-100 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  const orderToAdd = {
                    ...newOrder,
                    id: newOrder.id || `FS-${Math.floor(Math.random() * 9000) + 1000}`
                  } as MockOrder;
                  setMockOrders((prev) => [orderToAdd, ...prev]);

                  // Deduct stock
                  if (orderToAdd.lineItems) {
                    const updatedProducts = config.products.map(p => {
                      const lineItem = orderToAdd.lineItems.find(li => li.productId === p.id);
                      if (lineItem) {
                        return { ...p, stock: Math.max(0, (p.stock || 0) - lineItem.quantity), sold: (p.sold || 0) + lineItem.quantity };
                      }
                      return p;
                    });
                    patchConfig({ products: updatedProducts });
                  }

                  setIsAddingOrder(false);
                  setNewOrder({
                    id: "",
                    customer: "",
                    email: "",
                    phone: "",
                    address: "",
                    items: "",
                    lineItems: [],
                    total: 0,
                    status: "Pending",
                    date: new Date().toISOString().slice(0, 10),
                    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }),
                    type: "Manual",
                  });
                }}
                className="px-6 py-2.5 bg-[#b90064] text-white rounded-xl text-sm font-semibold hover:bg-[#9c0056] transition-colors shadow-md"
              >
                Save Order
              </button>
            </div>
          </div>
        </div>
      )}

      {/* New Product Modal */}
      {isAddingProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl max-w-xl w-full overflow-hidden shadow-2xl border border-pink-100 animate-in fade-in zoom-in duration-200">
            <div className="flex items-center justify-between p-6 border-b border-pink-50 bg-pink-50/30">
              <h3 className="text-xl font-bold text-[#b90064]">Add New Product</h3>
              <button
                type="button"
                onClick={() => setIsAddingProduct(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="p-8 space-y-4 overflow-y-auto max-h-[70vh]">
              <Field label="Product Image">
                <div className="relative group cursor-pointer border-2 border-dashed border-pink-100 rounded-2xl p-8 text-center hover:bg-pink-50 transition-colors">
                  <input
                    type="text"
                    className="absolute inset-0 opacity-0 cursor-pointer"
                    placeholder="Enter image URL"
                    value={newProduct.image}
                    onChange={(e) => setNewProduct({ ...newProduct, image: e.target.value })}
                  />
                  <div className="space-y-2">
                    <div className="w-12 h-12 bg-pink-100 rounded-full flex items-center justify-center mx-auto text-[#b90064]">
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                    </div>
                    <p className="text-sm font-semibold text-gray-700">Click to upload or enter URL</p>
                    <p className="text-xs text-gray-400">PNG, JPG, WebP up to 5MB</p>
                  </div>
                  {newProduct.image && (
                    <div className="mt-4 p-2 bg-white rounded-xl border border-pink-50 shadow-sm inline-block">
                      <img src={newProduct.image} alt="Preview" className="h-20 w-20 object-cover rounded-lg" />
                    </div>
                  )}
                </div>
              </Field>

              <div className="grid grid-cols-2 gap-4">
                <Field label="Product Name">
                  <input
                    type="text"
                    className="w-full rounded-xl border border-pink-100 bg-[#fcf9f8] px-4 py-2 text-sm"
                    value={newProduct.name}
                    onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                  />
                </Field>
                <Field label="Category">
                  <select
                    className="w-full rounded-xl border border-pink-100 bg-[#fcf9f8] px-4 py-2 text-sm"
                    value={newProduct.category}
                    onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
                  >
                    <option value="Roses">Roses</option>
                    <option value="Lilies">Lilies</option>
                    <option value="Tulips">Tulips</option>
                    <option value="Luxury">Luxury</option>
                    <option value="Birthday">Birthday</option>
                  </select>
                </Field>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <Field label="Price (₹)">
                  <input
                    type="number"
                    className="w-full rounded-xl border border-pink-100 bg-[#fcf9f8] px-4 py-2 text-sm"
                    value={newProduct.price}
                    onChange={(e) => setNewProduct({ ...newProduct, price: Number(e.target.value) || 0 })}
                  />
                </Field>
                <Field label="Initial Stock">
                  <input
                    type="number"
                    className="w-full rounded-xl border border-pink-100 bg-[#fcf9f8] px-4 py-2 text-sm"
                    value={newProduct.stock}
                    onChange={(e) => setNewProduct({ ...newProduct, stock: Number(e.target.value) || 0 })}
                  />
                </Field>
                <Field label="Initial Sold">
                  <input
                    type="number"
                    className="w-full rounded-xl border border-pink-100 bg-[#fcf9f8] px-4 py-2 text-sm"
                    value={newProduct.sold}
                    onChange={(e) => setNewProduct({ ...newProduct, sold: Number(e.target.value) || 0 })}
                  />
                </Field>
              </div>
            </div>

            <div className="p-6 bg-gray-50 border-t border-gray-100 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setIsAddingProduct(false)}
                className="px-6 py-2.5 border border-gray-300 text-gray-700 rounded-xl text-sm font-semibold hover:bg-gray-100 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  const nextId = Math.max(0, ...config.products.map((p) => p.id)) + 1;
                  const prod = { ...newProduct, id: nextId } as Product;
                  patchConfig({ products: [...config.products, prod] });
                  setIsAddingProduct(false);
                  setNewProduct({
                    name: "",
                    price: 0,
                    category: "Roses",
                    image: "https://images.unsplash.com/photo-1561181286-d3fee7d55364?w=500&h=500&fit=crop&q=80",
                    rating: 4.8,
                    reviews: 0,
                    stock: 50,
                    sold: 0,
                  });
                }}
                className="px-6 py-2.5 bg-[#b90064] text-white rounded-xl text-sm font-semibold hover:bg-[#9c0056] transition-colors shadow-md"
              >
                Save Product
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Preview Modal */}
      {previewSection && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden shadow-2xl">
            <div className="flex items-center justify-between p-4 border-b border-pink-100">
              <h3 className="text-lg font-semibold text-[#b90064]">Preview: {previewSection}</h3>
              <button
                type="button"
                onClick={() => setPreviewSection(null)}
                className="text-gray-500 hover:text-gray-700"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="p-6 overflow-y-auto max-h-[calc(90vh-80px)] bg-[#fcf9f8]">
              {previewSection === "navbar" && (
                <div className="border border-pink-100 rounded-xl p-4 bg-white">
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">{config.brand.logoEmoji}</span>
                      <div>
                        <div className="font-bold text-[#b90064]">{config.brand.name}</div>
                        <div className="text-[9px] uppercase tracking-wider text-[#b90064]">{config.brand.tagline}</div>
                      </div>
                    </div>
                    <div className="flex gap-4 text-sm">
                      {config.navLinks.map((link) => (
                        <a key={link.href} href={link.href} className="text-gray-600 hover:text-[#b90064]">
                          {link.label}
                        </a>
                      ))}
                    </div>
                  </div>
                  <div className="mt-2 text-xs text-center text-white bg-[#b90064] py-1">
                    {config.announcement}
                  </div>
                </div>
              )}
              {previewSection === "home-hero" && (
                <div className="border border-pink-100 rounded-xl overflow-hidden bg-white">
                  <div className="relative h-64 bg-gradient-to-br from-pink-100 to-white">
                    <img src={config.homeHero.heroImage} alt="" className="w-full h-full object-cover opacity-80" />
                    <div className="absolute inset-0 bg-gradient-to-r from-white/90 to-transparent" />
                    <div className="absolute inset-0 p-8 flex flex-col justify-center">
                      <span className="text-xs font-semibold text-[#e6007e] bg-[#ffd9e2] px-3 py-1 rounded-full w-fit mb-4">
                        {config.homeHero.tagline}
                      </span>
                      <h1 className="text-3xl font-bold text-[#1c1b1b] mb-2">
                        {config.homeHero.headingLinePrefix} <em className="text-[#b90064]">{config.homeHero.headingItalicWord}</em> {config.homeHero.headingLineMid} <em className="text-[#b90064]">{config.homeHero.headingHighlightWord}</em>
                      </h1>
                      <p className="text-gray-600 mb-4">{config.homeHero.subheading}</p>
                      <div className="flex gap-2">
                        <button className="bg-[#b90064] text-white px-4 py-2 rounded-full text-sm">{config.homeHero.cta}</button>
                        <button className="border border-[#b90064] text-[#b90064] px-4 py-2 rounded-full text-sm">{config.homeHero.ctaSecondary}</button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
              {previewSection === "occasions" && (
                <div className="border border-pink-100 rounded-xl p-6 bg-white">
                  <div className="text-center mb-6">
                    <p className="text-xs font-semibold text-[#e6007e] mb-2">{config.occasionsSection.eyebrow}</p>
                    <h2 className="text-2xl font-bold">
                      {config.occasionsSection.titleBefore} <em className="text-[#b90064]">{config.occasionsSection.titleEm}</em> {config.occasionsSection.titleAfter}
                    </h2>
                  </div>
                  <div className="grid grid-cols-3 gap-4">
                    {config.occasions.slice(0, 6).map((o) => (
                      <div key={o.label} className="border border-pink-100 rounded-xl p-4 text-center hover:bg-pink-50">
                        <div className="text-2xl mb-2">{o.icon}</div>
                        <h3 className="font-semibold text-sm">{o.label}</h3>
                        <p className="text-xs text-gray-500">{o.count}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {previewSection === "why-features" && (
                <div className="border border-pink-100 rounded-xl p-6 bg-white">
                  <div className="grid grid-cols-3 gap-4">
                    {config.whyFeatures.map((f) => (
                      <div key={f.title} className="border border-pink-100 rounded-xl p-4 text-center">
                        <div className="text-2xl mb-2">{f.icon}</div>
                        <h3 className="font-semibold text-sm mb-1">{f.title}</h3>
                        <p className="text-xs text-gray-500">{f.desc}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {previewSection === "testimonials" && (
                <div className="border border-pink-100 rounded-xl p-6 bg-white">
                  <div className="grid grid-cols-3 gap-4">
                    {config.testimonials.slice(0, 3).map((t) => (
                      <div key={t.name} className="border border-pink-100 rounded-xl p-4">
                        <div className="flex items-center gap-2 mb-2">
                          <div className="w-8 h-8 rounded-full bg-pink-100 flex items-center justify-center text-xs font-bold text-[#b90064]">
                            {t.avatar}
                          </div>
                          <div>
                            <h4 className="font-semibold text-sm">{t.name}</h4>
                            <p className="text-xs text-gray-500">{t.location}</p>
                          </div>
                        </div>
                        <p className="text-sm text-gray-600 italic">"{t.text}"</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {previewSection === "footer" && (
                <div className="border border-pink-100 rounded-xl p-6 bg-white">
                  <div className="grid grid-cols-4 gap-4">
                    <div>
                      <div className="font-bold text-[#b90064] mb-2">{config.brand.name}</div>
                      <p className="text-xs text-gray-500">{config.brand.tagline}</p>
                    </div>
                    {config.footerColumns.map((col, idx) => (
                      <div key={idx}>
                        <h5 className="font-semibold text-sm mb-2">{col.title}</h5>
                        <ul className="space-y-1">
                          {col.links.map((link, linkIdx) => (
                            <li key={linkIdx} className="text-xs text-gray-500 hover:text-[#b90064]">
                              {typeof link === 'string' ? link : link.label}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {previewSection === "cart" && (
                <div className="border border-pink-100 rounded-xl p-8 bg-white text-center space-y-6">
                  <h1 className="text-3xl font-eb-garamond text-gray-900">{config.cart.title}</h1>
                  <div className="py-12 bg-[#fcf9f8] rounded-2xl border border-dashed border-pink-100">
                    <p className="text-gray-500 mb-6">{config.cart.emptyMessage}</p>
                    <button className="bg-[#b90064] text-white px-8 py-3 rounded-full text-sm font-bold shadow-lg">
                      {config.cart.emptyCta}
                    </button>
                  </div>
                </div>
              )}
              {previewSection === "about" && (
                <div className="border border-pink-100 rounded-xl overflow-hidden bg-white">
                  <div className="relative h-64 flex items-center justify-center">
                    <img src={config.about.heroImage} alt="" className="absolute inset-0 w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/40" />
                    <div className="relative text-center p-8">
                      <h1 className="text-3xl font-eb-garamond text-white mb-2">{config.about.heroTitle}</h1>
                      <p className="text-white/80 italic text-sm">{config.about.heroSubtitle}</p>
                    </div>
                  </div>
                  <div className="p-8 grid md:grid-cols-2 gap-8 items-center bg-[#fcf9f8]">
                    <div>
                      <h2 className="text-2xl font-eb-garamond text-[#b90064] mb-4">{config.about.rootsTitle}</h2>
                      <p className="text-xs text-gray-600 leading-relaxed mb-2">{config.about.rootsP1}</p>
                      <p className="text-xs text-gray-600 leading-relaxed">{config.about.rootsP2}</p>
                    </div>
                    <div className="rounded-2xl overflow-hidden aspect-video border-4 border-white shadow-sm">
                      <img src={config.about.rootsImage} alt="" className="w-full h-full object-cover" />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <header className="sticky top-0 z-30 border-b border-pink-100/90 bg-white/95 backdrop-blur">
        <div className="max-w-[1400px] mx-auto px-4 py-3 sm:py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex-1">
            <h1 className="text-lg font-bold text-[#b90064] tracking-tight">Florenza admin</h1>
            <p className="text-[10px] sm:text-xs text-[#5d4d52] mt-0.5 font-medium">
              Manage your boutique's inventory and content in real-time.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                if (confirm("Reset all content to built-in defaults?")) resetToDefaults();
              }}
              className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs sm:text-sm font-semibold text-rose-800 hover:bg-rose-100"
            >
              Reset to Defaults
            </button>
            <a
              href="/"
              className="rounded-xl bg-[#b90064] px-5 py-2 text-xs sm:text-sm font-bold text-white hover:bg-[#9c0056] shadow-md transition-all active:scale-95"
            >
              View Storefront
            </a>
          </div>
        </div>
      </header>

      <div className="max-w-[1400px] mx-auto flex flex-col md:flex-row items-start min-h-[calc(100vh-5rem)]">
        {/* Mobile Toggle */}
        <div className="md:hidden w-full px-4 py-3 border-b border-pink-50 bg-white flex justify-between items-center sticky top-[100px] sm:top-[73px] z-20">
          <span className="text-sm font-black text-[#b90064] uppercase tracking-[0.2em]">{adminSection}</span>
          <button 
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="p-2 text-[#b90064] hover:bg-pink-50 rounded-lg flex items-center gap-2 border border-pink-100"
          >
            <span className="text-[10px] font-bold uppercase tracking-widest">Menu</span>
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={isMobileMenuOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"} />
            </svg>
          </button>
        </div>

        <aside className={`${isMobileMenuOpen ? 'block shadow-xl' : 'hidden'} md:block w-full md:w-56 shrink-0 border-b md:border-b-0 md:border-r border-pink-100/90 bg-white/80 px-2 py-4 md:py-6 space-y-1 sticky top-[153px] sm:top-[126px] md:top-[73px] self-start max-h-[calc(100vh-5rem)] overflow-y-auto z-10 transition-all`}>
          <div onClick={() => setIsMobileMenuOpen(false)}>
            {sidebarBtn("dashboard", "Dashboard", <IconDashboard />)}
            {sidebarBtn("orders", "Orders", <IconOrders />)}
            {sidebarBtn("inventory", "Inventory", <IconInventory />)}
            {sidebarBtn("customers", "Customers", <IconCustomers />)}
            {sidebarBtn("site", "Site Content", <IconSiteContent />)}
          </div>
        </aside>

        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 space-y-8 md:space-y-10">
          {adminSection === "dashboard" && (
            <div className="space-y-8">
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="rounded-2xl border border-pink-100 bg-white p-6 shadow-sm">
                  <p className="text-xs font-semibold uppercase tracking-wide text-[#b90064]">Total Revenue</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">₹4,22,000</p>
                  <p className="text-sm text-green-600 mt-1">↑ 12% vs last month</p>
                </div>
                <div className="rounded-2xl border border-pink-100 bg-white p-6 shadow-sm">
                  <p className="text-xs font-semibold uppercase tracking-wide text-[#b90064]">Orders</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">{mockOrders.length + 1052}</p>
                  <p className="text-sm text-green-600 mt-1">↑ 8% vs last month</p>
                </div>
                <div className="rounded-2xl border border-pink-100 bg-white p-6 shadow-sm">
                  <p className="text-xs font-semibold uppercase tracking-wide text-[#b90064]">Conversion Rate</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">{MOCK_ANALYTICS.conversion}</p>
                  <p className="text-sm text-[#5d4d52] mt-1">Steady performance</p>
                </div>
                <div className="rounded-2xl border border-pink-100 bg-white p-6 shadow-sm">
                  <p className="text-xs font-semibold uppercase tracking-wide text-[#b90064]">Avg. Order Value</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">{MOCK_ANALYTICS.avgOrder}</p>
                  <p className="text-sm text-amber-600 mt-1">↓ 2% vs last month</p>
                </div>
              </div>

              <div className="grid lg:grid-cols-2 gap-8">
                <div className="rounded-2xl border border-pink-100 bg-white p-6 shadow-sm">
                  <h3 className="text-base font-bold text-gray-900 mb-6">Revenue Growth</h3>
                  <div className="flex items-end gap-2 h-48">
                    {MOCK_ANALYTICS.revenue.map((val, i) => (
                      <div key={i} className="flex-1 bg-pink-100 rounded-t-lg relative group transition-all hover:bg-pink-200" style={{ height: `${(val / 80000) * 100}%` }}>
                        <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-[#1c1b1b] text-white text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity">
                          ₹{(val / 1000).toFixed(0)}k
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="flex justify-between mt-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                    <span>Mon</span>
                    <span>Tue</span>
                    <span>Wed</span>
                    <span>Thu</span>
                    <span>Fri</span>
                    <span>Sat</span>
                    <span>Sun</span>
                  </div>
                </div>

                <div className="rounded-2xl border border-pink-100 bg-white p-6 shadow-sm">
                  <h3 className="text-base font-bold text-gray-900 mb-6">Popular Categories</h3>
                  <div className="space-y-4">
                    {[
                      { label: "Roses", val: 45, color: "bg-rose-500" },
                      { label: "Lilies", val: 25, color: "bg-pink-400" },
                      { label: "Tulips", val: 18, color: "bg-amber-400" },
                      { label: "Others", val: 12, color: "bg-gray-300" },
                    ].map((cat) => (
                      <div key={cat.label} className="space-y-1.5">
                        <div className="flex justify-between text-xs font-semibold">
                          <span>{cat.label}</span>
                          <span>{cat.val}%</span>
                        </div>
                        <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
                          <div className={`h-full ${cat.color}`} style={{ width: `${cat.val}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-pink-100 bg-white p-6 shadow-sm">
                <p className="text-sm text-[#5d4d52] leading-relaxed italic">
                  "Your store is performing <strong className="text-[#b90064]">15% better</strong> than the market average this week. Consider promoting 'Roses' for the upcoming weekend."
                </p>
              </div>
            </div>
          )}

          {adminSection === "orders" && (
            <section className="rounded-2xl border border-pink-100 bg-white p-6 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <h2 className="text-lg font-semibold text-[#b90064]">Orders</h2>
                <div className="flex flex-1 w-full sm:w-auto gap-3">
                  <input
                    type="text"
                    placeholder="Search name or phone..."
                    className="flex-1 rounded-xl border border-pink-100 bg-[#fcf9f8] px-4 py-2 text-sm outline-none focus:ring-1 focus:ring-[#b90064]"
                    value={orderSearch}
                    onChange={(e) => setOrderSearch(e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={() => setIsAddingOrder(true)}
                    className="shrink-0 px-4 py-2 bg-[#b90064] text-white rounded-xl text-sm font-bold shadow-sm"
                  >
                    + Add Order
                  </button>
                </div>
              </div>
              <div className="rounded-xl border border-pink-50 overflow-hidden">
                {/* Mobile view: Cards */}
                <div className="block sm:hidden divide-y divide-pink-50">
                  {mockOrders.filter(o => 
                    o.customer.toLowerCase().includes(orderSearch.toLowerCase()) || 
                    (o.phone && o.phone.includes(orderSearch))
                  ).map((row, idx) => (
                    <div key={row.id} className="p-4 space-y-3 bg-white hover:bg-pink-50/20 transition-colors">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="text-[10px] font-mono text-gray-400">{row.id}</p>
                          <h3 className="font-bold text-gray-900">{row.customer}</h3>
                        </div>
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${row.status.toLowerCase() === 'shipped' ? 'bg-green-100 text-green-800' :
                            row.status.toLowerCase() === 'processing' ? 'bg-blue-100 text-blue-800' :
                              'bg-amber-100 text-amber-800'
                          }`}>
                          {row.status}
                        </span>
                      </div>
                      <p className="text-xs text-gray-600 line-clamp-1">{row.items}</p>
                      <div className="flex justify-between items-center pt-1">
                        <span className="font-bold text-[#b90064]">₹{row.total.toLocaleString()}</span>
                        <div className="flex gap-4">
                          <Link href={`/admin/orders/${row.id}`} className="text-xs font-semibold text-[#b90064]">Details</Link>
                          <button onClick={() => setMockOrders((p) => p.filter((_, i) => i !== idx))} className="text-xs text-rose-500">Delete</button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Desktop view: Table */}
                <div className="hidden sm:block overflow-x-auto">
                  <table className="min-w-full text-sm">
                    <thead className="bg-pink-50/80 text-left text-xs uppercase tracking-wide text-[#5d4d52]">
                      <tr>
                        <th className="px-3 py-3">Order</th>
                        <th className="px-3 py-3">Customer</th>
                        <th className="px-3 py-3">Items</th>
                        <th className="px-3 py-3">Total</th>
                        <th className="px-3 py-3">Status</th>
                        <th className="px-3 py-3">Date</th>
                        <th className="px-3 py-3" />
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-pink-50 bg-white">
                      {mockOrders.filter(o => 
                        o.customer.toLowerCase().includes(orderSearch.toLowerCase()) || 
                        (o.phone && o.phone.includes(orderSearch))
                      ).map((row, idx) => (
                        <tr key={row.id} className="text-[#1c1b1b] hover:bg-pink-50/30 transition-colors">
                          <td className="px-3 py-4 font-mono text-xs">{row.id}</td>
                          <td className="px-3 py-4 font-medium">{row.customer}</td>
                          <td className="px-3 py-4 text-gray-600 truncate max-w-[10rem]">{row.items}</td>
                          <td className="px-3 py-4 font-bold text-[#b90064]">₹{row.total.toLocaleString()}</td>
                          <td className="px-3 py-4">
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${row.status.toLowerCase() === 'shipped' ? 'bg-green-100 text-green-800' :
                                row.status.toLowerCase() === 'processing' ? 'bg-blue-100 text-blue-800' :
                                  'bg-amber-100 text-amber-800'
                              }`}>
                              {row.status}
                            </span>
                          </td>
                          <td className="px-3 py-4 text-gray-500">{row.date}</td>
                          <td className="px-3 py-4 text-right">
                            <div className="flex items-center gap-3">
                              <Link
                                href={`/admin/orders/${row.id}`}
                                className="text-xs font-semibold text-[#b90064] hover:underline"
                              >
                                Details
                              </Link>
                              <button
                                type="button"
                                className="text-xs text-rose-400 hover:text-rose-600"
                                onClick={() => setMockOrders((p) => p.filter((_, i) => i !== idx))}
                              >
                                Remove
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>
          )}

          {adminSection === "customers" && (
            <section className="rounded-2xl border border-pink-100 bg-white p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-lg font-semibold text-[#b90064]">Customers</h2>
                <button
                  type="button"
                  onClick={() =>
                    setMockCustomers((prev) => [
                      ...prev,
                      {
                        id: `c${prev.length + 1}`,
                        name: "New customer",
                        email: "new@example.com",
                        city: "City",
                        orders: 0,
                      },
                    ])
                  }
                  className="text-sm font-semibold text-[#b90064] hover:underline"
                >
                  + Add row
                </button>
              </div>
              <div className="rounded-xl border border-pink-50 overflow-hidden">
                {/* Mobile view: Editable Cards */}
                <div className="block sm:hidden divide-y divide-pink-50">
                  {mockCustomers.map((row, idx) => (
                    <div key={row.id} className="p-4 space-y-4 bg-white">
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] font-black uppercase tracking-widest text-[#b90064]">Customer #{row.id}</span>
                        <button
                          type="button"
                          className="text-xs text-rose-500 font-bold uppercase tracking-widest"
                          onClick={() => setMockCustomers((p) => p.filter((_, i) => i !== idx))}
                        >
                          Remove
                        </button>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div className="col-span-2">
                          <Field label="Name">
                            <input
                              className="w-full rounded-xl border border-pink-100 bg-[#fcf9f8] px-3 py-2 text-sm"
                              value={row.name}
                              onChange={(e) =>
                                setMockCustomers((p) =>
                                  p.map((r, i) => (i === idx ? { ...r, name: e.target.value } : r))
                                )
                              }
                            />
                          </Field>
                        </div>
                        <div className="col-span-2">
                          <Field label="Email">
                            <input
                              className="w-full rounded-xl border border-pink-100 bg-[#fcf9f8] px-3 py-2 text-sm"
                              value={row.email}
                              onChange={(e) =>
                                setMockCustomers((p) =>
                                  p.map((r, i) => (i === idx ? { ...r, email: e.target.value } : r))
                                )
                              }
                            />
                          </Field>
                        </div>
                        <Field label="City">
                          <input
                            className="w-full rounded-xl border border-pink-100 bg-[#fcf9f8] px-3 py-2 text-sm"
                            value={row.city}
                            onChange={(e) =>
                              setMockCustomers((p) =>
                                p.map((r, i) => (i === idx ? { ...r, city: e.target.value } : r))
                              )
                            }
                          />
                        </Field>
                        <Field label="Orders">
                          <input
                            type="number"
                            className="w-full rounded-xl border border-pink-100 bg-[#fcf9f8] px-3 py-2 text-sm"
                            value={row.orders}
                            onChange={(e) =>
                              setMockCustomers((p) =>
                                p.map((r, i) =>
                                  i === idx ? { ...r, orders: Number(e.target.value) || 0 } : r
                                )
                              )
                            }
                          />
                        </Field>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Desktop view: Table */}
                <div className="hidden sm:block overflow-x-auto">
                  <table className="min-w-full text-sm">
                    <thead className="bg-pink-50/80 text-left text-xs uppercase tracking-wide text-[#5d4d52]">
                      <tr>
                        <th className="px-3 py-3">Name</th>
                        <th className="px-3 py-3">Email</th>
                        <th className="px-3 py-3">City</th>
                        <th className="px-3 py-3">Orders</th>
                        <th className="px-3 py-3" />
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-pink-50 bg-white">
                      {mockCustomers.map((row, idx) => (
                        <tr key={row.id}>
                          <td className="px-3 py-3">
                            <input
                              className="w-full min-w-[8rem] rounded-lg border border-pink-100 bg-[#fcf9f8] px-2 py-1 text-sm focus:border-[#b90064] outline-none"
                              value={row.name}
                              onChange={(e) =>
                                setMockCustomers((p) =>
                                  p.map((r, i) => (i === idx ? { ...r, name: e.target.value } : r))
                                )
                              }
                            />
                          </td>
                          <td className="px-3 py-3">
                            <input
                              className="w-full min-w-[10rem] rounded-lg border border-pink-100 bg-[#fcf9f8] px-2 py-1 text-sm focus:border-[#b90064] outline-none"
                              value={row.email}
                              onChange={(e) =>
                                setMockCustomers((p) =>
                                  p.map((r, i) => (i === idx ? { ...r, email: e.target.value } : r))
                                )
                              }
                            />
                          </td>
                          <td className="px-3 py-3">
                            <input
                              className="w-32 rounded-lg border border-pink-100 bg-[#fcf9f8] px-2 py-1 text-sm focus:border-[#b90064] outline-none"
                              value={row.city}
                              onChange={(e) =>
                                setMockCustomers((p) =>
                                  p.map((r, i) => (i === idx ? { ...r, city: e.target.value } : r))
                                )
                              }
                            />
                          </td>
                          <td className="px-3 py-3">
                            <input
                              type="number"
                              className="w-20 rounded-lg border border-pink-100 bg-[#fcf9f8] px-2 py-1 text-sm focus:border-[#b90064] outline-none"
                              value={row.orders}
                              onChange={(e) =>
                                setMockCustomers((p) =>
                                  p.map((r, i) =>
                                    i === idx ? { ...r, orders: Number(e.target.value) || 0 } : r
                                  )
                                )
                              }
                            />
                          </td>
                          <td className="px-3 py-3 text-right">
                            <button
                              type="button"
                              className="text-xs text-rose-300 hover:text-rose-600 font-bold"
                              onClick={() => setMockCustomers((p) => p.filter((_, i) => i !== idx))}
                            >
                              REMOVE
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>
          )}

          {adminSection === "site" && (
            <div className="space-y-8 pb-20">
              <section className="rounded-3xl border border-pink-100 bg-white shadow-sm overflow-hidden">
                <div className="flex items-center justify-between gap-2 p-6 bg-pink-50/30 border-b border-pink-50">
                  <h2 className="text-lg font-bold text-[#b90064]">Design & Pricing</h2>
                  {editingSection === "design" ? (
                    <button onClick={() => setEditingSection(null)} className="px-6 py-2 bg-[#b90064] text-white rounded-xl text-xs font-bold shadow-md hover:bg-[#9c0056]">Save Changes</button>
                  ) : (
                    <button onClick={() => setEditingSection("design")} className="px-6 py-2 border border-pink-200 text-[#b90064] rounded-xl text-xs font-bold hover:bg-pink-50">Edit Section</button>
                  )}
                </div>
                <div className={`p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 transition-all ${editingSection === "design" ? 'opacity-100' : 'opacity-60 pointer-events-none grayscale-[0.5]'}`}>
                  <Field label="Page background">
                    <input type="text" value={config.design.pageBackground} onChange={(e) => patchConfig({ design: { ...config.design, pageBackground: e.target.value } })} className="w-full rounded-xl border border-pink-100 bg-[#fcf9f8] px-4 py-2 text-sm text-gray-900" />
                  </Field>
                  <Field label="Hero blush">
                    <input type="text" value={config.design.heroBlush} onChange={(e) => patchConfig({ design: { ...config.design, heroBlush: e.target.value } })} className="w-full rounded-xl border border-pink-100 bg-[#fcf9f8] px-4 py-2 text-sm text-gray-900" />
                  </Field>
                  <Field label="Primary Color">
                    <input type="text" value={config.design.primary} onChange={(e) => patchConfig({ design: { ...config.design, primary: e.target.value } })} className="w-full rounded-xl border border-pink-100 bg-[#fcf9f8] px-4 py-2 text-sm text-gray-900" />
                  </Field>
                  <Field label="Accent Color">
                    <input type="text" value={config.design.accent} onChange={(e) => patchConfig({ design: { ...config.design, accent: e.target.value } })} className="w-full rounded-xl border border-pink-100 bg-[#fcf9f8] px-4 py-2 text-sm text-gray-900" />
                  </Field>
                  <Field label="Currency symbol">
                    <input type="text" value={config.pricing.currencySymbol} onChange={(e) => patchConfig({ pricing: { ...config.pricing, currencySymbol: e.target.value } })} className="w-full rounded-xl border border-pink-100 bg-[#fcf9f8] px-4 py-2 text-sm text-gray-900" />
                  </Field>
                </div>
              </section>

              <section className="rounded-3xl border border-pink-100 bg-white shadow-sm overflow-hidden">
                <div className="flex items-center justify-between gap-2 p-6 bg-pink-50/30 border-b border-pink-50">
                  <div className="flex items-center gap-3">
                    <h2 className="text-lg font-bold text-[#b90064]">Navigation Links</h2>
                    <button type="button" onClick={addNav} className="text-[10px] font-black uppercase tracking-widest text-pink-400 hover:text-[#b90064] underline">+ Add Link</button>
                  </div>
                  {editingSection === "nav" ? (
                    <button onClick={() => setEditingSection(null)} className="px-6 py-2 bg-[#b90064] text-white rounded-xl text-xs font-bold shadow-md hover:bg-[#9c0056]">Save Changes</button>
                  ) : (
                    <button onClick={() => setEditingSection("nav")} className="px-6 py-2 border border-pink-200 text-[#b90064] rounded-xl text-xs font-bold hover:bg-pink-50">Edit Section</button>
                  )}
                </div>
                <div className={`p-6 space-y-3 transition-all ${editingSection === "nav" ? 'opacity-100' : 'opacity-60 pointer-events-none grayscale-[0.5]'}`}>
                  {config.navLinks.map((link, idx) => (
                    <div key={`nav-${idx}`} className="flex flex-wrap gap-2 items-end bg-[#fcf9f8] p-3 rounded-xl border border-pink-50">
                      <Field label="Label">
                        <input type="text" value={link.label} onChange={(e) => updateNav(idx, { label: e.target.value })} className="w-40 rounded-lg border border-pink-100 bg-white text-gray-900 px-3 py-2 text-sm" />
                      </Field>
                      <Field label="Href">
                        <input type="text" value={link.href} onChange={(e) => updateNav(idx, { href: e.target.value })} className="w-56 rounded-lg border border-pink-100 bg-white text-gray-900 px-3 py-2 text-sm" />
                      </Field>
                      <button type="button" onClick={() => removeNav(idx)} className="mb-1 rounded-lg border border-rose-200 px-3 py-1.5 text-xs text-rose-600 hover:bg-rose-50">Remove</button>
                    </div>
                  ))}
                </div>
              </section>

              <section className="rounded-3xl border border-pink-100 bg-white shadow-sm overflow-hidden">
                <div className="flex items-center justify-between gap-2 p-6 bg-pink-50/30 border-b border-pink-50">
                  <div className="flex items-center gap-3">
                    <h2 className="text-lg font-bold text-[#b90064]">Home Hero</h2>
                    <button type="button" onClick={() => setPreviewSection("home-hero")} className="text-[10px] font-black uppercase tracking-widest text-pink-400 hover:text-[#b90064] underline">Preview</button>
                  </div>
                  {editingSection === "hero" ? (
                    <button onClick={() => setEditingSection(null)} className="px-6 py-2 bg-[#b90064] text-white rounded-xl text-xs font-bold shadow-md hover:bg-[#9c0056]">Save Changes</button>
                  ) : (
                    <button onClick={() => setEditingSection("hero")} className="px-6 py-2 border border-pink-200 text-[#b90064] rounded-xl text-xs font-bold hover:bg-pink-50">Edit Section</button>
                  )}
                </div>
                <div className={`p-6 space-y-6 transition-all ${editingSection === "hero" ? 'opacity-100' : 'opacity-60 pointer-events-none grayscale-[0.5]'}`}>
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {(
                      [
                        ["tagline", "Tagline pill"],
                        ["headingLinePrefix", "Heading prefix"],
                        ["headingItalicWord", "Italic word"],
                        ["headingLineMid", "Heading middle"],
                        ["headingHighlightWord", "Highlight word"],
                        ["cta", "Primary CTA"],
                        ["ctaSecondary", "Secondary CTA"],
                        ["heroImage", "Hero image URL"],
                        ["trust1", "Trust line 1"],
                        ["trust2", "Trust line 2"],
                        ["trust3", "Trust line 3"],
                      ] as const
                    ).map(([key, label]) => (
                      <Field key={key} label={label}>
                        <input type="text" value={String(config.homeHero[key])} onChange={(e) => patchConfig({ homeHero: { ...config.homeHero, [key]: e.target.value } })} className="w-full rounded-xl border border-pink-100 bg-[#fcf9f8] px-4 py-2 text-sm" />
                      </Field>
                    ))}
                  </div>
                  <Field label="Subheading (long)">
                    <textarea value={config.homeHero.subheading} onChange={(e) => patchConfig({ homeHero: { ...config.homeHero, subheading: e.target.value } })} rows={3} className="w-full rounded-xl border border-pink-100 bg-[#fcf9f8] px-4 py-2 text-sm" />
                  </Field>
                </div>
              </section>

              <section className="rounded-3xl border border-pink-100 bg-white shadow-sm overflow-hidden">
                <div className="flex items-center justify-between gap-2 p-6 bg-pink-50/30 border-b border-pink-50">
                  <h2 className="text-lg font-bold text-[#b90064]">Home Featured Strip</h2>
                  {editingSection === "featured" ? (
                    <button onClick={() => setEditingSection(null)} className="px-6 py-2 bg-[#b90064] text-white rounded-xl text-xs font-bold shadow-md hover:bg-[#9c0056]">Save Changes</button>
                  ) : (
                    <button onClick={() => setEditingSection("featured")} className="px-6 py-2 border border-pink-200 text-[#b90064] rounded-xl text-xs font-bold hover:bg-pink-50">Edit Section</button>
                  )}
                </div>
                <div className={`p-6 grid md:grid-cols-3 gap-4 transition-all ${editingSection === "featured" ? 'opacity-100' : 'opacity-60 pointer-events-none grayscale-[0.5]'}`}>
                  <Field label="Kicker"><input type="text" value={config.homeFeatured.kicker} onChange={(e) => patchConfig({ homeFeatured: { ...config.homeFeatured, kicker: e.target.value } })} className="w-full rounded-xl border border-pink-100 bg-[#fcf9f8] px-4 py-2 text-sm" /></Field>
                  <Field label="Title"><input type="text" value={config.homeFeatured.title} onChange={(e) => patchConfig({ homeFeatured: { ...config.homeFeatured, title: e.target.value } })} className="w-full rounded-xl border border-pink-100 bg-[#fcf9f8] px-4 py-2 text-sm" /></Field>
                  <Field label="View all label"><input type="text" value={config.homeFeatured.viewAllLabel} onChange={(e) => patchConfig({ homeFeatured: { ...config.homeFeatured, viewAllLabel: e.target.value } })} className="w-full rounded-xl border border-pink-100 bg-[#fcf9f8] px-4 py-2 text-sm" /></Field>
                </div>
              </section>

              <section className="rounded-2xl border border-pink-100 bg-white p-6 shadow-sm space-y-4">
                <h2 className="text-lg font-semibold text-[#b90064]">Shop page hero & sidebar</h2>
                <div className="grid md:grid-cols-2 gap-4">
                  <Field label="Hero image URL">
                    <div className="relative border-2 border-dashed border-pink-100 rounded-xl p-4 bg-[#fcf9f8] hover:bg-pink-50 transition-colors">
                      <input
                        type="text"
                        value={config.shopHero.image}
                        onChange={(e) => patchConfig({ shopHero: { ...config.shopHero, image: e.target.value } })}
                        className="w-full text-xs text-gray-500 bg-transparent outline-none"
                        placeholder="Enter image URL"
                      />
                      <div className="flex items-center gap-2 mt-2 opacity-60">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        <span className="text-[10px] font-bold uppercase tracking-wider">Image link active</span>
                      </div>
                    </div>
                  </Field>
                  <Field label="Eyebrow">
                    <input
                      type="text"
                      value={config.shopHero.eyebrow}
                      onChange={(e) => patchConfig({ shopHero: { ...config.shopHero, eyebrow: e.target.value } })}
                      className="w-full rounded-lg border border-pink-100 bg-[#fcf9f8] px-3 py-2 text-sm text-gray-900"
                    />
                  </Field>
                  <Field label="Title">
                    <input
                      type="text"
                      value={config.shopHero.title}
                      onChange={(e) => patchConfig({ shopHero: { ...config.shopHero, title: e.target.value } })}
                      className="w-full rounded-lg border border-pink-100 bg-[#fcf9f8] px-3 py-2 text-sm text-gray-900"
                    />
                  </Field>
                  <Field label="Primary CTA label">
                    <input
                      type="text"
                      value={config.shopHero.primaryCta}
                      onChange={(e) => patchConfig({ shopHero: { ...config.shopHero, primaryCta: e.target.value } })}
                      className="w-full rounded-lg border border-pink-100 bg-[#fcf9f8] px-3 py-2 text-sm text-gray-900"
                    />
                  </Field>
                  <Field label="Secondary CTA label">
                    <input
                      type="text"
                      value={config.shopHero.secondaryCta}
                      onChange={(e) => patchConfig({ shopHero: { ...config.shopHero, secondaryCta: e.target.value } })}
                      className="w-full rounded-lg border border-pink-100 bg-[#fcf9f8] px-3 py-2 text-sm text-gray-900"
                    />
                  </Field>
                </div>
                <Field label="Description">
                  <textarea
                    value={config.shopHero.description}
                    onChange={(e) => patchConfig({ shopHero: { ...config.shopHero, description: e.target.value } })}
                    rows={3}
                    className="w-full rounded-lg border border-pink-100 bg-[#fcf9f8] px-3 py-2 text-sm text-gray-900"
                  />
                </Field>
                <div className="grid md:grid-cols-3 gap-4">
                  <Field label="Care card title">
                    <input
                      type="text"
                      value={config.shopSidebar.careTitle}
                      onChange={(e) =>
                        patchConfig({ shopSidebar: { ...config.shopSidebar, careTitle: e.target.value } })
                      }
                      className="w-full rounded-lg border border-pink-100 bg-[#fcf9f8] px-3 py-2 text-sm text-gray-900"
                    />
                  </Field>
                  <Field label="Read more label">
                    <input
                      type="text"
                      value={config.shopSidebar.readMoreLabel}
                      onChange={(e) =>
                        patchConfig({ shopSidebar: { ...config.shopSidebar, readMoreLabel: e.target.value } })
                      }
                      className="w-full rounded-lg border border-pink-100 bg-[#fcf9f8] px-3 py-2 text-sm text-gray-900"
                    />
                  </Field>
                </div>
                <Field label="Care card body">
                  <textarea
                    value={config.shopSidebar.careBody}
                    onChange={(e) => patchConfig({ shopSidebar: { ...config.shopSidebar, careBody: e.target.value } })}
                    rows={3}
                    className="w-full rounded-lg border border-pink-100 bg-[#fcf9f8] px-3 py-2 text-sm text-gray-900"
                  />
                </Field>
              </section>

              <section className="rounded-3xl border border-pink-100 bg-white shadow-sm overflow-hidden">
                <div className="flex items-center justify-between gap-2 p-6 bg-pink-50/30 border-b border-pink-50">
                  <div className="flex items-center gap-3">
                    <h2 className="text-lg font-bold text-[#b90064]">Occasions</h2>
                    <div className="flex gap-2">
                      <button type="button" onClick={() => setPreviewSection("occasions")} className="text-[10px] font-black uppercase tracking-widest text-pink-400 hover:text-[#b90064] underline">Preview</button>
                      <button type="button" onClick={addOccasion} className="text-[10px] font-black uppercase tracking-widest text-pink-400 hover:text-[#b90064] underline">+ Add</button>
                    </div>
                  </div>
                  {editingSection === "occasions" ? (
                    <button onClick={() => setEditingSection(null)} className="px-6 py-2 bg-[#b90064] text-white rounded-xl text-xs font-bold shadow-md hover:bg-[#9c0056]">Save Changes</button>
                  ) : (
                    <button onClick={() => setEditingSection("occasions")} className="px-6 py-2 border border-pink-200 text-[#b90064] rounded-xl text-xs font-bold hover:bg-pink-50">Edit Section</button>
                  )}
                </div>
                <div className={`p-6 space-y-6 transition-all ${editingSection === "occasions" ? 'opacity-100' : 'opacity-60 pointer-events-none grayscale-[0.5]'}`}>
                  <div className="grid md:grid-cols-4 gap-4">
                    <Field label="Section eyebrow"><input type="text" value={config.occasionsSection.eyebrow} onChange={(e) => patchConfig({ occasionsSection: { ...config.occasionsSection, eyebrow: e.target.value } })} className="w-full rounded-xl border border-pink-100 bg-[#fcf9f8] px-4 py-2 text-sm" /></Field>
                    <Field label="Title prefix"><input type="text" value={config.occasionsSection.titleBefore} onChange={(e) => patchConfig({ occasionsSection: { ...config.occasionsSection, titleBefore: e.target.value } })} className="w-full rounded-xl border border-pink-100 bg-[#fcf9f8] px-4 py-2 text-sm" /></Field>
                    <Field label="Title emphasis"><input type="text" value={config.occasionsSection.titleEm} onChange={(e) => patchConfig({ occasionsSection: { ...config.occasionsSection, titleEm: e.target.value } })} className="w-full rounded-xl border border-pink-100 bg-[#fcf9f8] px-4 py-2 text-sm" /></Field>
                    <Field label="Title suffix"><input type="text" value={config.occasionsSection.titleAfter} onChange={(e) => patchConfig({ occasionsSection: { ...config.occasionsSection, titleAfter: e.target.value } })} className="w-full rounded-xl border border-pink-100 bg-[#fcf9f8] px-4 py-2 text-sm" /></Field>
                  </div>
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {config.occasions.map((o, idx) => (
                      <div key={`occ-${idx}`} className="bg-[#fcf9f8] p-4 rounded-2xl border border-pink-50 space-y-3">
                        <div className="flex gap-3">
                          <Field label="Icon"><input type="text" value={o.icon} onChange={(e) => updateOccasion(idx, { icon: e.target.value })} className="w-12 rounded-lg border border-pink-100 bg-white px-2 py-2 text-center" /></Field>
                          <Field label="Label" className="flex-1"><input type="text" value={o.label} onChange={(e) => updateOccasion(idx, { label: e.target.value })} className="w-full rounded-lg border border-pink-100 bg-white px-3 py-2 text-sm" /></Field>
                        </div>
                        <Field label="Count text"><input type="text" value={o.count} onChange={(e) => updateOccasion(idx, { count: e.target.value })} className="w-full rounded-lg border border-pink-100 bg-white px-3 py-2 text-sm" /></Field>
                        <button type="button" onClick={() => removeOccasion(idx)} className="text-[10px] font-black uppercase tracking-widest text-rose-300 hover:text-rose-600">Remove</button>
                      </div>
                    ))}
                  </div>
                </div>
              </section>

              <section className="rounded-2xl border border-pink-100 bg-white p-6 shadow-sm space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-lg font-semibold text-[#b90064]">Why us</h2>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => setPreviewSection("why-features")} className="text-sm text-pink-400 hover:underline">
                      Preview
                    </button>
                    <button type="button" onClick={addWhy} className="text-sm text-pink-400 hover:underline">
                      + Add feature
                    </button>
                  </div>
                </div>
                <div className="grid md:grid-cols-3 gap-3">
                  <Field label="Eyebrow">
                    <input
                      type="text"
                      value={config.whySection.eyebrow}
                      onChange={(e) => patchConfig({ whySection: { ...config.whySection, eyebrow: e.target.value } })}
                      className="w-full rounded-lg border border-pink-100 bg-[#fcf9f8] px-3 py-2 text-sm text-gray-900"
                    />
                  </Field>
                  <Field label="Title">
                    <input
                      type="text"
                      value={config.whySection.title}
                      onChange={(e) => patchConfig({ whySection: { ...config.whySection, title: e.target.value } })}
                      className="w-full rounded-lg border border-pink-100 bg-[#fcf9f8] px-3 py-2 text-sm text-gray-900"
                    />
                  </Field>
                </div>
                <Field label="Subtitle">
                  <textarea
                    value={config.whySection.subtitle}
                    onChange={(e) => patchConfig({ whySection: { ...config.whySection, subtitle: e.target.value } })}
                    rows={2}
                    className="w-full rounded-lg border border-pink-100 bg-[#fcf9f8] px-3 py-2 text-sm text-gray-900"
                  />
                </Field>
                <div className="space-y-3">
                  {config.whyFeatures.map((f, idx) => (
                    <div key={`why-${idx}`} className="grid md:grid-cols-4 gap-2 border border-pink-100 rounded-xl p-3 bg-white/50">
                      <Field label="Icon">
                        <input
                          type="text"
                          value={f.icon}
                          onChange={(e) => updateWhy(idx, { icon: e.target.value })}
                          className="w-full rounded-lg border border-pink-100 bg-[#fcf9f8] px-2 py-2 text-sm text-gray-900"
                        />
                      </Field>
                      <Field label="Title">
                        <input
                          type="text"
                          value={f.title}
                          onChange={(e) => updateWhy(idx, { title: e.target.value })}
                          className="w-full rounded-lg border border-pink-100 bg-[#fcf9f8] px-2 py-2 text-sm text-gray-900"
                        />
                      </Field>
                      <Field label="Description">
                        <input
                          type="text"
                          value={f.desc}
                          onChange={(e) => updateWhy(idx, { desc: e.target.value })}
                          className="w-full rounded-lg border border-pink-100 bg-[#fcf9f8] px-2 py-2 text-sm text-gray-900"
                        />
                      </Field>
                      <button type="button" onClick={() => removeWhy(idx)} className="self-end text-xs text-rose-300">
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
                <h3 className="text-sm font-semibold text-[#b90064] pt-2">Trust badges</h3>
                <div className="grid sm:grid-cols-2 gap-3">
                  {config.trustBadges.map((b, idx) => (
                    <div key={`trust-${idx}`} className="flex flex-wrap gap-2 border border-pink-100 rounded-xl p-3 bg-white/50">
                      <Field label="Icon">
                        <input
                          type="text"
                          value={b.icon}
                          onChange={(e) => updateTrust(idx, { icon: e.target.value })}
                          className="w-16 rounded-lg border border-pink-100 bg-[#fcf9f8] text-gray-900 px-2 py-2 text-sm"
                        />
                      </Field>
                      <Field label="Label">
                        <input
                          type="text"
                          value={b.label}
                          onChange={(e) => updateTrust(idx, { label: e.target.value })}
                          className="w-32 rounded-lg border border-pink-100 bg-[#fcf9f8] text-gray-900 px-2 py-2 text-sm"
                        />
                      </Field>
                      <Field label="Description">
                        <input
                          type="text"
                          value={b.desc}
                          onChange={(e) => updateTrust(idx, { desc: e.target.value })}
                          className="w-40 rounded-lg border border-pink-100 bg-[#fcf9f8] text-gray-900 px-2 py-2 text-sm"
                        />
                      </Field>
                    </div>
                  ))}
                </div>
              </section>

              <section className="rounded-2xl border border-pink-100 bg-white p-6 shadow-sm space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-lg font-semibold text-[#b90064]">Testimonials</h2>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => setPreviewSection("testimonials")} className="text-sm text-pink-400 hover:underline">
                      Preview
                    </button>
                    <button type="button" onClick={addTestimonial} className="text-sm text-pink-400 hover:underline">
                      + Add
                    </button>
                  </div>
                </div>
                <div className="grid md:grid-cols-2 gap-3">
                  <Field label="Eyebrow">
                    <input
                      type="text"
                      value={config.testimonialsSection.eyebrow}
                      onChange={(e) =>
                        patchConfig({
                          testimonialsSection: { ...config.testimonialsSection, eyebrow: e.target.value },
                        })
                      }
                      className="w-full rounded-lg border border-pink-100 bg-[#fcf9f8] px-3 py-2 text-sm text-gray-900"
                    />
                  </Field>
                  <Field label="Title">
                    <input
                      type="text"
                      value={config.testimonialsSection.title}
                      onChange={(e) =>
                        patchConfig({
                          testimonialsSection: { ...config.testimonialsSection, title: e.target.value },
                        })
                      }
                      className="w-full rounded-lg border border-pink-100 bg-[#fcf9f8] px-3 py-2 text-sm text-gray-900"
                    />
                  </Field>
                </div>
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {config.testimonials.map((t, idx) => (
                    <div key={`t-${idx}`} className="border border-pink-100 rounded-xl p-3 bg-white/50 space-y-2">
                      <div className="flex flex-wrap gap-2">
                        <Field label="Name">
                          <input
                            type="text"
                            value={t.name}
                            onChange={(e) => updateTestimonial(idx, { name: e.target.value })}
                            className="w-40 rounded-lg border border-pink-100 bg-[#fcf9f8] text-gray-900 px-2 py-2 text-sm"
                          />
                        </Field>
                        <Field label="Location">
                          <input
                            type="text"
                            value={t.location}
                            onChange={(e) => updateTestimonial(idx, { location: e.target.value })}
                            className="w-32 rounded-lg border border-pink-100 bg-[#fcf9f8] text-gray-900 px-2 py-2 text-sm"
                          />
                        </Field>
                        <Field label="Avatar (2 letters)">
                          <input
                            type="text"
                            value={t.avatar}
                            onChange={(e) => updateTestimonial(idx, { avatar: e.target.value })}
                            className="w-16 rounded-lg border border-pink-100 bg-[#fcf9f8] text-gray-900 px-2 py-2 text-sm"
                          />
                        </Field>
                        <Field label="Rating (1-5)">
                          <input
                            type="number"
                            min={1}
                            max={5}
                            value={t.rating}
                            onChange={(e) =>
                              updateTestimonial(idx, { rating: Math.min(5, Math.max(1, Number(e.target.value) || 5)) })
                            }
                            className="w-20 rounded-lg border border-pink-100 bg-[#fcf9f8] text-gray-900 px-2 py-2 text-sm"
                          />
                        </Field>
                      </div>
                      <Field label="Quote">
                        <textarea
                          value={t.text}
                          onChange={(e) => updateTestimonial(idx, { text: e.target.value })}
                          rows={2}
                          className="w-full rounded-lg border border-pink-100 bg-[#fcf9f8] px-2 py-2 text-sm text-gray-900"
                        />
                      </Field>
                      <button type="button" onClick={() => removeTestimonial(idx)} className="text-xs text-rose-300">
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              </section>

              <section className="rounded-3xl border border-pink-100 bg-white shadow-sm overflow-hidden">
                <div className="flex items-center justify-between gap-2 p-6 bg-pink-50/30 border-b border-pink-50">
                  <h2 className="text-lg font-bold text-[#b90064]">Newsletter strip</h2>
                  {editingSection === "newsletter" ? (
                    <button onClick={() => setEditingSection(null)} className="px-6 py-2 bg-[#b90064] text-white rounded-xl text-xs font-bold shadow-md hover:bg-[#9c0056]">Save Changes</button>
                  ) : (
                    <button onClick={() => setEditingSection("newsletter")} className="px-6 py-2 border border-pink-200 text-[#b90064] rounded-xl text-xs font-bold hover:bg-pink-50">Edit Section</button>
                  )}
                </div>
                <div className={`p-6 space-y-4 transition-all ${editingSection === "newsletter" ? 'opacity-100' : 'opacity-60 pointer-events-none grayscale-[0.5]'}`}>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Field label="Emoji"><input type="text" value={config.newsletter.emoji} onChange={(e) => patchConfig({ newsletter: { ...config.newsletter, emoji: e.target.value } })} className="w-full rounded-xl border border-pink-100 bg-[#fcf9f8] px-4 py-2 text-sm" /></Field>
                    <Field label="Title"><input type="text" value={config.newsletter.title} onChange={(e) => patchConfig({ newsletter: { ...config.newsletter, title: e.target.value } })} className="w-full rounded-xl border border-pink-100 bg-[#fcf9f8] px-4 py-2 text-sm" /></Field>
                  </div>
                  <Field label="Description"><textarea value={config.newsletter.description} onChange={(e) => patchConfig({ newsletter: { ...config.newsletter, description: e.target.value } })} rows={2} className="w-full rounded-xl border border-pink-100 bg-[#fcf9f8] px-4 py-2 text-sm" /></Field>
                </div>
              </section>

              <section className="rounded-2xl border border-pink-100 bg-white p-6 shadow-sm space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-lg font-semibold text-[#b90064]">Footer copy</h2>
                  <button type="button" onClick={() => setPreviewSection("footer")} className="text-sm text-pink-400 hover:underline">
                    Preview
                  </button>
                </div>
                <Field label="Tagline">
                  <textarea
                    value={config.footer.tagline}
                    onChange={(e) => patchConfig({ footer: { ...config.footer, tagline: e.target.value } })}
                    rows={3}
                    className="w-full rounded-lg border border-pink-100 bg-[#fcf9f8] px-3 py-2 text-sm text-gray-900"
                  />
                </Field>
                <div className="grid md:grid-cols-2 gap-3">
                  <Field label="Newsletter eyebrow">
                    <input
                      type="text"
                      value={config.footer.newsletterEyebrow}
                      onChange={(e) =>
                        patchConfig({ footer: { ...config.footer, newsletterEyebrow: e.target.value } })
                      }
                      className="w-full rounded-lg border border-pink-100 bg-[#fcf9f8] px-3 py-2 text-sm text-gray-900"
                    />
                  </Field>
                  <Field label="Copyright suffix">
                    <input
                      type="text"
                      value={config.footer.copyrightLine}
                      onChange={(e) =>
                        patchConfig({ footer: { ...config.footer, copyrightLine: e.target.value } })
                      }
                      className="w-full rounded-lg border border-pink-100 bg-[#fcf9f8] px-3 py-2 text-sm text-gray-900"
                    />
                  </Field>
                </div>
              </section>

              <section className="rounded-3xl border border-pink-100 bg-white shadow-sm overflow-hidden">
                <div className="flex items-center justify-between gap-2 p-6 bg-pink-50/30 border-b border-pink-50">
                  <div className="flex items-center gap-3">
                    <h2 className="text-lg font-bold text-[#b90064]">Cart Page</h2>
                    <button type="button" onClick={() => setPreviewSection("cart")} className="text-[10px] font-black uppercase tracking-widest text-pink-400 hover:text-[#b90064] underline">Preview</button>
                  </div>
                  {editingSection === "cart" ? (
                    <button onClick={() => setEditingSection(null)} className="px-6 py-2 bg-[#b90064] text-white rounded-xl text-xs font-bold shadow-md hover:bg-[#9c0056]">Save Changes</button>
                  ) : (
                    <button onClick={() => setEditingSection("cart")} className="px-6 py-2 border border-pink-200 text-[#b90064] rounded-xl text-xs font-bold hover:bg-pink-50">Edit Section</button>
                  )}
                </div>
                <div className={`p-6 space-y-6 transition-all ${editingSection === "cart" ? 'opacity-100' : 'opacity-60 pointer-events-none grayscale-[0.5]'}`}>
                  <div className="grid md:grid-cols-2 gap-4">
                    <Field label="Page title"><input type="text" value={config.cart.title} onChange={(e) => patchConfig({ cart: { ...config.cart, title: e.target.value } })} className="w-full rounded-xl border border-pink-100 bg-[#fcf9f8] px-4 py-2 text-sm" /></Field>
                    <Field label="Empty CTA"><input type="text" value={config.cart.emptyCta} onChange={(e) => patchConfig({ cart: { ...config.cart, emptyCta: e.target.value } })} className="w-full rounded-xl border border-pink-100 bg-[#fcf9f8] px-4 py-2 text-sm" /></Field>
                  </div>
                  <Field label="Empty message"><textarea value={config.cart.emptyMessage} onChange={(e) => patchConfig({ cart: { ...config.cart, emptyMessage: e.target.value } })} rows={2} className="w-full rounded-xl border border-pink-100 bg-[#fcf9f8] px-4 py-2 text-sm" /></Field>
                </div>
              </section>

              <section className="rounded-3xl border border-pink-100 bg-white shadow-sm overflow-hidden">
                <div className="flex items-center justify-between gap-2 p-6 bg-pink-50/30 border-b border-pink-50">
                  <div className="flex items-center gap-3">
                    <h2 className="text-lg font-bold text-[#b90064]">About Us page</h2>
                    <button type="button" onClick={() => setPreviewSection("about")} className="text-[10px] font-black uppercase tracking-widest text-pink-400 hover:text-[#b90064] underline">
                      Preview
                    </button>
                  </div>
                  {editingSection === "about" ? (
                    <button onClick={() => setEditingSection(null)} className="px-6 py-2 bg-[#b90064] text-white rounded-xl text-xs font-bold shadow-md hover:bg-[#9c0056]">Save Changes</button>
                  ) : (
                    <button onClick={() => setEditingSection("about")} className="px-6 py-2 border border-pink-200 text-[#b90064] rounded-xl text-xs font-bold hover:bg-pink-50">Edit Section</button>
                  )}
                </div>
                <div className={`p-6 space-y-6 ${editingSection === "about" ? 'opacity-100' : 'opacity-60 pointer-events-none grayscale-[0.5]'}`}>
                  <div className="grid md:grid-cols-2 gap-4">
                    <Field label="Hero title"><input type="text" value={config.about.heroTitle} onChange={(e) => patchConfig({ about: { ...config.about, heroTitle: e.target.value } })} className="w-full rounded-xl border border-pink-100 bg-[#fcf9f8] px-4 py-2 text-sm" /></Field>
                    <Field label="Hero subtitle"><input type="text" value={config.about.heroSubtitle} onChange={(e) => patchConfig({ about: { ...config.about, heroSubtitle: e.target.value } })} className="w-full rounded-xl border border-pink-100 bg-[#fcf9f8] px-4 py-2 text-sm" /></Field>
                  </div>
                  <div className="grid md:grid-cols-2 gap-4">
                    <Field label="Roots title"><input type="text" value={config.about.rootsTitle} onChange={(e) => patchConfig({ about: { ...config.about, rootsTitle: e.target.value } })} className="w-full rounded-xl border border-pink-100 bg-[#fcf9f8] px-4 py-2 text-sm" /></Field>
                    <Field label="Roots image URL"><input type="text" value={config.about.rootsImage} onChange={(e) => patchConfig({ about: { ...config.about, rootsImage: e.target.value } })} className="w-full rounded-xl border border-pink-100 bg-[#fcf9f8] px-4 py-2 text-sm" /></Field>
                  </div>
                  <div className="grid md:grid-cols-2 gap-4">
                    <Field label="Description P1"><textarea value={config.about.rootsP1} onChange={(e) => patchConfig({ about: { ...config.about, rootsP1: e.target.value } })} className="w-full rounded-xl border border-pink-100 bg-[#fcf9f8] px-4 py-2 text-sm" rows={3} /></Field>
                    <Field label="Description P2"><textarea value={config.about.rootsP2} onChange={(e) => patchConfig({ about: { ...config.about, rootsP2: e.target.value } })} className="w-full rounded-xl border border-pink-100 bg-[#fcf9f8] px-4 py-2 text-sm" rows={3} /></Field>
                  </div>
                </div>
              </section>
            </div>
          )}

          {adminSection === "inventory" && (
            <section className="rounded-3xl border border-pink-100 bg-white p-6 shadow-sm space-y-6">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-lg font-semibold text-[#b90064]">Products ({config.products.length})</h2>
                <button
                  type="button"
                  onClick={() => setIsAddingProduct(true)}
                  className="rounded-xl bg-[#b90064] px-3 py-2 text-sm font-semibold text-white hover:bg-[#9c0056]"
                >
                  + Add product
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {config.products.map((p) => {
                  const isEditing = editingProductId === p.id;
                  return (
                    <div key={p.id} className={`rounded-3xl border transition-all duration-300 ${isEditing ? 'border-[#b90064] bg-white shadow-xl scale-[1.02] z-10' : 'border-pink-100 bg-[#fcf9f8]/90 hover:bg-white hover:shadow-lg'}`}>
                      <div className="p-5 space-y-4">
                        <div className="flex items-center justify-between gap-2">
                          <span className="px-3 py-1 bg-pink-100 text-[#b90064] text-[10px] font-black uppercase tracking-widest rounded-full">
                            {p.category}
                          </span>
                          <div className="flex gap-1">
                            {isEditing ? (
                              <button
                                onClick={() => setEditingProductId(null)}
                                className="px-4 py-1.5 bg-[#b90064] text-white rounded-full text-[10px] font-black uppercase tracking-widest shadow-md hover:bg-[#9c0056]"
                              >
                                Save
                              </button>
                            ) : (
                              <button
                                onClick={() => setEditingProductId(p.id)}
                                className="px-4 py-1.5 border border-pink-200 text-[#b90064] rounded-full text-[10px] font-black uppercase tracking-widest hover:bg-pink-50 transition-colors"
                              >
                                Edit
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                if (confirm("Delete this product?")) {
                                  patchConfig({ products: config.products.filter((item) => item.id !== p.id) });
                                }
                              }}
                              className="w-7 h-7 flex items-center justify-center text-rose-300 hover:text-rose-600 hover:bg-rose-50 rounded-full transition-colors"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
                            </button>
                          </div>
                        </div>

                        {isEditing ? (
                          <div className="space-y-4 animate-in fade-in slide-in-from-top-2">
                            <div className="grid grid-cols-1 xs:grid-cols-2 gap-3">
                              <div className="xs:col-span-2">
                                <Field label="Name">
                                  <input
                                    type="text"
                                    value={p.name}
                                    onChange={(e) => updateProduct(p.id, { name: e.target.value })}
                                    className="w-full rounded-xl border border-pink-100 bg-white px-3 py-2 text-sm text-gray-900 focus:border-[#b90064] outline-none"
                                  />
                                </Field>
                              </div>
                              <Field label="Price (₹)">
                                <input
                                  type="number"
                                  value={p.price}
                                  onChange={(e) => updateProduct(p.id, { price: Number(e.target.value) || 0 })}
                                  className="w-full rounded-xl border border-pink-100 bg-white px-3 py-2 text-sm text-gray-900 focus:border-[#b90064] outline-none"
                                />
                              </Field>
                              <Field label="Stock">
                                <input
                                  type="number"
                                  value={p.stock ?? 0}
                                  onChange={(e) => updateProduct(p.id, { stock: Number(e.target.value) || 0 })}
                                  className="w-full rounded-xl border border-pink-100 bg-green-50/50 px-3 py-2 text-sm text-gray-900 font-bold focus:border-[#b90064] outline-none"
                                />
                              </Field>
                              <Field label="Sold">
                                <input
                                  type="number"
                                  value={p.sold ?? 0}
                                  onChange={(e) => updateProduct(p.id, { sold: Number(e.target.value) || 0 })}
                                  className="w-full rounded-xl border border-pink-100 bg-blue-50/50 px-3 py-2 text-sm text-gray-900 font-bold focus:border-[#b90064] outline-none"
                                />
                              </Field>
                            </div>
                            <Field label="Image URL">
                              <input
                                type="text"
                                value={p.image}
                                onChange={(e) => updateProduct(p.id, { image: e.target.value })}
                                className="w-full rounded-xl border border-pink-100 bg-white px-3 py-2 text-sm text-gray-900 focus:border-[#b90064] outline-none"
                              />
                            </Field>
                          </div>
                        ) : (
                          <div className="flex gap-4 items-center animate-in fade-in">
                            <div className="w-20 h-20 rounded-2xl overflow-hidden bg-white border border-pink-50 shadow-sm shrink-0">
                              <img src={p.image} alt={p.name} className="w-full h-full object-cover" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <h3 className="font-bold text-gray-900 truncate">{p.name}</h3>
                              <p className="text-[#b90064] font-black text-lg">₹{p.price}</p>
                              <div className="flex gap-2 mt-1">
                                <span className="text-[10px] font-bold text-green-600 bg-green-50 px-2 py-0.5 rounded-full">Stock: {p.stock}</span>
                                <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">Sold: {p.sold}</span>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </main>
      </div>
    </div>
  );
}


