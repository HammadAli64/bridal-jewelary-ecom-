"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { api, Order } from "@/lib/api";

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api.admin.orders(page).then(setOrders).catch(() => setOrders([])).finally(() => setLoading(false));
  }, [page]);

  async function updateStatus(orderId: number, status: string) {
    try {
      await api.admin.updateOrderStatus(orderId, status);
      setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
    } catch {}
  }

  return (
    <div>
      <h1 className="font-serif text-2xl text-cream-100 mb-8">Orders</h1>
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-24 bg-charcoal-700 rounded-xl animate-pulse" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <p className="text-cream-300/80">No orders yet.</p>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <motion.div
              key={order.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="bg-charcoal-800 rounded-xl p-6 border border-charcoal-700"
            >
              <div className="flex flex-wrap justify-between gap-4">
                <div>
                  <p className="font-medium text-cream-100">#{order.order_number}</p>
                  <p className="text-sm text-cream-300/80">{order.shipping_name} · {order.shipping_email}</p>
                  <p className="text-gold-400 mt-1">${order.total.toFixed(2)}</p>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    value={order.status}
                    onChange={(e) => updateStatus(order.id, e.target.value)}
                    className="bg-charcoal-700 border border-charcoal-600 rounded-lg px-3 py-2 text-cream-100 text-sm"
                  >
                    <option value="pending">Pending</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="shipped">Shipped</option>
                    <option value="delivered">Delivered</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
              </div>
              <ul className="mt-4 text-sm text-cream-300/80 space-y-1">
                {order.items.map((i) => (
                  <li key={i.id}>{i.product_name} × {i.quantity} @ ${i.unit_price.toFixed(2)}</li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>
      )}
      {orders.length >= 20 && (
        <div className="flex justify-center gap-2 mt-6">
          <button
            type="button"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="px-4 py-2 bg-charcoal-700 text-cream-100 rounded-lg hover:bg-charcoal-600"
          >
            Previous
          </button>
          <span className="px-4 py-2 text-cream-300">Page {page}</span>
          <button
            type="button"
            onClick={() => setPage((p) => p + 1)}
            className="px-4 py-2 bg-charcoal-700 text-cream-100 rounded-lg hover:bg-charcoal-600"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
