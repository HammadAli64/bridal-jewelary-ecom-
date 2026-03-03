"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { api, AdminStats } from "@/lib/api";

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<AdminStats | null>(null);

  useEffect(() => {
    api.admin.stats().then(setStats).catch(() => setStats(null));
  }, []);

  if (!stats) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-32 bg-charcoal-700 rounded-xl animate-pulse" />
        ))}
      </div>
    );
  }

  const cards = [
    { label: "Total orders", value: stats.orders_count, color: "gold" },
    { label: "Products", value: stats.products_count, color: "gold" },
    { label: "Users", value: stats.users_count, color: "gold" },
    { label: "Revenue", value: "$" + stats.total_revenue.toFixed(2), color: "gold" },
  ];

  return (
    <div>
      <motion.h1
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="font-serif text-2xl text-cream-100 mb-8"
      >
        Dashboard
      </motion.h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        {cards.map((card, i) => (
          <motion.div
            key={card.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="bg-charcoal-800 rounded-xl p-6 border border-charcoal-700"
          >
            <p className="text-cream-300/80 text-sm">{card.label}</p>
            <p className="text-2xl font-semibold text-gold-400 mt-1">{card.value}</p>
          </motion.div>
        ))}
      </div>

      {stats.orders_by_status && stats.orders_by_status.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="bg-charcoal-800 rounded-xl p-6 border border-charcoal-700"
        >
          <h2 className="font-serif text-lg text-cream-100 mb-4">Orders by status</h2>
          <div className="flex flex-wrap gap-4">
            {stats.orders_by_status.map(({ status, count }) => (
              <div key={status} className="px-4 py-2 bg-charcoal-700 rounded-lg">
                <span className="text-cream-200 capitalize">{status}</span>
                <span className="ml-2 text-gold-400 font-medium">{count}</span>
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
}
