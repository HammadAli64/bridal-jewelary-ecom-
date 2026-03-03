"use client";

import { useEffect, useState, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { api, Product, Category, ProductListResponse } from "@/lib/api";
import { ProductCard } from "@/components/ProductCard";

export default function ProductsPage() {
  const searchParams = useSearchParams();
  const [data, setData] = useState<ProductListResponse | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [categoryId, setCategoryId] = useState<number | undefined>();
  const [minPrice, setMinPrice] = useState<number | undefined>();
  const [maxPrice, setMaxPrice] = useState<number | undefined>();
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("newest");
  const [searchInput, setSearchInput] = useState("");
  const [featuredOnly, setFeaturedOnly] = useState(false);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.products.list({
        page,
        per_page: 12,
        category_id: categoryId,
        min_price: minPrice,
        max_price: maxPrice,
        search: search || undefined,
        sort,
        featured_only: featuredOnly || undefined,
      });
      setData(res);
    } catch {
      setData({ products: [], total: 0, page: 1, per_page: 12 });
    } finally {
      setLoading(false);
    }
  }, [page, categoryId, minPrice, maxPrice, search, sort, featuredOnly]);

  useEffect(() => {
    api.products.categories().then(setCategories).catch(() => setCategories([]));
  }, []);

  useEffect(() => {
    const cat = searchParams.get("category");
    if (cat) {
      const c = categories.find((x) => x.slug === cat);
      if (c) setCategoryId(c.id);
    }
    const feat = searchParams.get("featured");
    if (feat === "1") setFeaturedOnly(true);
  }, [searchParams]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const totalPages = data ? Math.ceil(data.total / data.per_page) : 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <motion.h1
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="font-serif text-4xl text-charcoal-800 mb-8"
      >
        Shop All
      </motion.h1>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Filters sidebar */}
        <motion.aside
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:w-64 shrink-0 space-y-6"
        >
          <div>
            <label className="block text-sm font-medium text-charcoal-700 mb-2">Search</label>
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && setSearch(searchInput)}
              placeholder="Search products..."
              className="w-full px-4 py-2 rounded-xl border border-gold-200 focus:ring-2 focus:ring-gold-400 outline-none"
            />
            <button
              type="button"
              onClick={() => setSearch(searchInput)}
              className="mt-2 w-full py-2 bg-gold-100 text-gold-700 rounded-xl hover:bg-gold-200 transition-colors"
            >
              Search
            </button>
          </div>
          <div>
            <label className="block text-sm font-medium text-charcoal-700 mb-2">Category</label>
            <select
              value={categoryId ?? ""}
              onChange={(e) => setCategoryId(e.target.value ? Number(e.target.value) : undefined)}
              className="w-full px-4 py-2 rounded-xl border border-gold-200 focus:ring-2 focus:ring-gold-400 outline-none"
            >
              <option value="">All</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-charcoal-700 mb-2">Price range</label>
            <div className="flex gap-2">
              <input
                type="number"
                placeholder="Min"
                value={minPrice ?? ""}
                onChange={(e) => setMinPrice(e.target.value ? Number(e.target.value) : undefined)}
                className="w-full px-3 py-2 rounded-lg border border-gold-200 focus:ring-2 focus:ring-gold-400 outline-none"
              />
              <input
                type="number"
                placeholder="Max"
                value={maxPrice ?? ""}
                onChange={(e) => setMaxPrice(e.target.value ? Number(e.target.value) : undefined)}
                className="w-full px-3 py-2 rounded-lg border border-gold-200 focus:ring-2 focus:ring-gold-400 outline-none"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-charcoal-700 mb-2">Sort</label>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="w-full px-4 py-2 rounded-xl border border-gold-200 focus:ring-2 focus:ring-gold-400 outline-none"
            >
              <option value="newest">Newest</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </div>
        </motion.aside>

        <div className="flex-1">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="aspect-[3/4] bg-cream-200 rounded-2xl animate-pulse" />
              ))}
            </div>
          ) : data && data.products.length > 0 ? (
            <>
              <motion.div
                layout
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
              >
                {data.products.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </motion.div>
              {totalPages > 1 && (
                <div className="flex justify-center gap-2 mt-10">
                  <button
                    type="button"
                    onClick={() => setPage((x) => Math.max(1, x - 1))}
                    disabled={page <= 1}
                    className="px-4 py-2 rounded-lg border border-gold-300 text-gold-700 disabled:opacity-50 hover:bg-gold-50"
                  >
                    Previous
                  </button>
                  <span className="px-4 py-2 text-charcoal-600">
                    Page {page} of {totalPages}
                  </span>
                  <button
                    type="button"
                    onClick={() => setPage((x) => Math.min(totalPages, x + 1))}
                    disabled={page >= totalPages}
                    className="px-4 py-2 rounded-lg border border-gold-300 text-gold-700 disabled:opacity-50 hover:bg-gold-50"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-20"
            >
              <p className="text-charcoal-600 text-lg">No products found. Try adjusting filters.</p>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
