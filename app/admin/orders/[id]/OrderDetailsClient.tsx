"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import type { MockOrder } from "../../types";

const MOCK_ORDERS_KEY = "florenza-admin-mock-orders-v1";

export default function OrderDetailsClient({ id }: { id: string }) {
  const [order, setOrder] = useState<MockOrder | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(MOCK_ORDERS_KEY);
      if (saved) {
        const orders: MockOrder[] = JSON.parse(saved);
        const found = orders.find((o) => o.id === id);
        if (found) {
          setOrder(found);
        }
      }
    } catch (e) {
      console.error("Error loading order:", e);
    } finally {
      setLoading(false);
    }
  }, [id]);

  const handleSave = () => {
    if (!order) return;
    setSaving(true);
    try {
      const saved = localStorage.getItem(MOCK_ORDERS_KEY);
      if (saved) {
        const orders: MockOrder[] = JSON.parse(saved);
        const updated = orders.map((o) => (o.id === id ? order : o));
        localStorage.setItem(MOCK_ORDERS_KEY, JSON.stringify(updated));
        setMsg("Order updated successfully!");
        setTimeout(() => setMsg(null), 3000);
      }
    } catch (e) {
      console.error("Error saving order:", e);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#fdf8fa] flex items-center justify-center">
        <div className="animate-pulse text-[#b90064] font-semibold">Loading order details...</div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-[#fdf8fa] flex flex-col items-center justify-center p-4">
        <h1 className="text-2xl font-bold text-gray-800 mb-4">Order Not Found</h1>
        <p className="text-gray-600 mb-8">We couldn&apos;t find an order with ID: <span className="font-mono font-bold text-[#b90064]">{id}</span></p>
        <Link 
          href="/admin" 
          className="px-6 py-3 bg-[#b90064] text-white rounded-2xl font-semibold shadow-lg hover:bg-[#9c0056] transition-all"
        >
          Back to Dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fdf8fa] p-4 md:p-8 lg:p-12">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <Link 
            href="/admin" 
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#b90064] hover:gap-3 transition-all group"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back to Admin Dashboard
          </Link>
          <div className="flex items-center gap-4">
            {msg && <span className="text-sm font-bold text-green-600 animate-fade-in">{msg}</span>}
            <button
              onClick={handleSave}
              disabled={saving}
              className="px-6 py-2 bg-[#b90064] text-white rounded-xl text-sm font-bold shadow-lg hover:bg-[#9c0056] transition-all disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </div>

        <div className="bg-white rounded-[2.5rem] shadow-xl shadow-pink-100/50 border border-pink-100 overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-pink-50 to-white p-8 md:p-12 border-b border-pink-50 flex flex-wrap items-center justify-between gap-6">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <span className="px-3 py-1 bg-[#ffd9e2] text-[#b90064] text-[10px] font-bold uppercase tracking-widest rounded-full">
                  Order Details
                </span>
                <select
                  value={order.status}
                  onChange={(e) => setOrder({ ...order, status: e.target.value })}
                  className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest outline-none border-none cursor-pointer ${
                    order.status.toLowerCase() === 'shipped' ? 'bg-green-100 text-green-800' :
                    order.status.toLowerCase() === 'processing' ? 'bg-blue-100 text-blue-800' :
                    'bg-amber-100 text-amber-800'
                  }`}
                >
                  <option value="Paid">Paid</option>
                  <option value="Processing">Processing</option>
                  <option value="Shipped">Shipped</option>
                  <option value="Cancelled">Cancelled</option>
                  <option value="Pending">Pending</option>
                </select>
                <span className="px-3 py-1 bg-pink-100 text-pink-700 text-[10px] font-bold uppercase tracking-widest rounded-full">
                  {order.type}
                </span>
              </div>
              <h1 className="text-4xl font-bold text-gray-900 tracking-tight">{order.id}</h1>
              <div className="flex items-center gap-4 mt-2">
                <input
                  type="date"
                  value={order.date}
                  onChange={(e) => setOrder({ ...order, date: e.target.value })}
                  className="text-gray-500 font-medium bg-transparent border-b border-pink-100 focus:border-[#b90064] outline-none"
                />
                <input
                  type="time"
                  value={order.time}
                  onChange={(e) => setOrder({ ...order, time: e.target.value })}
                  className="text-gray-500 font-medium bg-transparent border-b border-pink-100 focus:border-[#b90064] outline-none"
                />
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm font-bold text-pink-400 uppercase tracking-widest mb-1">Total Amount</p>
              <div className="flex items-center justify-end gap-2">
                <span className="text-3xl font-black text-[#b90064]">₹</span>
                <input
                  type="number"
                  value={order.total}
                  onChange={(e) => setOrder({ ...order, total: Number(e.target.value) || 0 })}
                  className="text-5xl font-black text-[#b90064] w-48 text-right bg-transparent border-b-2 border-pink-100 focus:border-[#b90064] outline-none"
                />
              </div>
            </div>
          </div>

          <div className="p-8 md:p-12 grid md:grid-cols-2 gap-12">
            {/* Customer Info */}
            <div className="space-y-10">
              <section>
                <h3 className="text-xs font-bold text-pink-400 uppercase tracking-[0.2em] mb-6 border-b border-pink-50 pb-2">Customer Profile</h3>
                <div className="space-y-6">
                  <div>
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Full Name</p>
                    <input
                      type="text"
                      value={order.customer}
                      onChange={(e) => setOrder({ ...order, customer: e.target.value })}
                      className="text-lg font-bold text-gray-900 w-full bg-[#fcf9f8] px-3 py-2 rounded-xl border border-pink-50 focus:border-[#b90064] outline-none"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div>
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Phone Number</p>
                      <input
                        type="text"
                        value={order.phone}
                        onChange={(e) => setOrder({ ...order, phone: e.target.value })}
                        className="text-base font-semibold text-gray-700 w-full bg-[#fcf9f8] px-3 py-2 rounded-xl border border-pink-50 focus:border-[#b90064] outline-none"
                      />
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Email Address</p>
                      <input
                        type="email"
                        value={order.email}
                        onChange={(e) => setOrder({ ...order, email: e.target.value })}
                        className="text-base font-semibold text-gray-700 w-full bg-[#fcf9f8] px-3 py-2 rounded-xl border border-pink-50 focus:border-[#b90064] outline-none"
                      />
                    </div>
                  </div>
                </div>
              </section>

              <section>
                <h3 className="text-xs font-bold text-pink-400 uppercase tracking-[0.2em] mb-6 border-b border-pink-50 pb-2">Order Summary</h3>
                <div className="bg-pink-50/30 rounded-2xl p-6 border border-pink-50/50 space-y-4">
                  <div>
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">Line Items</p>
                    {order.lineItems && order.lineItems.length > 0 ? (
                      <div className="space-y-2">
                        {order.lineItems.map((li, idx) => (
                          <div key={idx} className="flex justify-between items-center bg-white p-3 rounded-xl border border-pink-50">
                            <div>
                              <p className="text-sm font-bold text-gray-800">{li.productName}</p>
                              <p className="text-[10px] text-gray-500">Qty: {li.quantity} × ₹{li.price}</p>
                            </div>
                            <p className="text-sm font-black text-[#b90064]">₹{li.quantity * li.price}</p>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <textarea
                        value={order.items}
                        onChange={(e) => setOrder({ ...order, items: e.target.value })}
                        className="w-full bg-white border border-pink-100 rounded-xl p-3 text-sm text-gray-700 font-semibold focus:border-[#b90064] outline-none"
                        rows={3}
                      />
                    )}
                  </div>
                </div>
              </section>
            </div>

            {/* Shipping Info */}
            <div className="space-y-10">
              <section>
                <h3 className="text-xs font-bold text-pink-400 uppercase tracking-[0.2em] mb-6 border-b border-pink-50 pb-2">Shipping Information</h3>
                <div className="bg-[#fcf9f8] rounded-3xl p-8 border border-pink-50 relative overflow-hidden group">
                  <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                    <svg className="w-24 h-24" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 010-5 2.5 2.5 0 010 5z" />
                    </svg>
                  </div>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-3">Delivery Address</p>
                  <textarea
                    value={order.address}
                    onChange={(e) => setOrder({ ...order, address: e.target.value })}
                    className="w-full bg-white border border-pink-100 rounded-xl p-4 text-lg text-gray-700 leading-relaxed font-medium focus:border-[#b90064] outline-none"
                    rows={4}
                  />
                </div>
              </section>

              <div className="pt-6">
                <button 
                  onClick={() => window.print()}
                  className="w-full py-4 bg-white border-2 border-pink-100 text-[#b90064] rounded-2xl font-bold text-sm hover:bg-pink-50 hover:border-pink-200 transition-all flex items-center justify-center gap-2"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                  </svg>
                  Print Order Receipt
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
