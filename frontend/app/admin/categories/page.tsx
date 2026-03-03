"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { api, Category } from "@/lib/api";

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.products.categories().then(setCategories).catch(() => setCategories([])).finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <h1 className="font-serif text-2xl text-cream-100 mb-8">Categories</h1>
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-14 bg-charcoal-700 rounded-xl animate-pulse" />
          ))}
        </div>
      ) : categories.length === 0 ? (
        <p className="text-cream-300/80">No categories. Add categories via API or seed.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {categories.map((c) => (
            <motion.div
              key={c.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="bg-charcoal-800 rounded-xl p-4 border border-charcoal-700"
            >
              <p className="font-medium text-cream-100">{c.name}</p>
              <p className="text-sm text-cream-300/80">{c.slug}</p>
              {c.description && <p className="text-sm text-cream-300/60 mt-1">{c.description}</p>}
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
