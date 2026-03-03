"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { api, Product, Category, ProductCreatePayload } from "@/lib/api";

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<"add" | "edit" | null>(null);
  const [editing, setEditing] = useState<Product | null>(null);
  const [form, setForm] = useState<Partial<ProductCreatePayload>>({
    name: "",
    slug: "",
    description: "",
    price: 0,
    compare_at_price: undefined,
    category_id: undefined,
    stock: 0,
    is_featured: false,
    images: [],
  });

  function loadProducts() {
    api.products.list({ per_page: 50 }).then((r) => setProducts(r.products)).catch(() => setProducts([]));
  }

  useEffect(() => {
    setLoading(true);
    loadProducts();
    api.products.categories().then(setCategories).catch(() => setCategories([]));
    setLoading(false);
  }, []);

  function openAdd() {
    setEditing(null);
    setForm({
      name: "",
      slug: "",
      description: "",
      price: 0,
      compare_at_price: undefined,
      category_id: undefined,
      stock: 0,
      is_featured: false,
      images: [{ url: "", alt: "", sort_order: 0 }],
    });
    setModal("add");
  }

  function openEdit(p: Product) {
    setEditing(p);
    setForm({
      name: p.name,
      slug: p.slug,
      description: p.description ?? "",
      price: p.price,
      compare_at_price: p.compare_at_price ?? undefined,
      category_id: p.category_id ?? undefined,
      stock: p.stock,
      is_featured: p.is_featured,
      images: p.images?.map((i) => ({ url: i.url, alt: i.alt ?? "", sort_order: i.sort_order })) ?? [],
    });
    setModal("edit");
  }

  async function save() {
    if (!form.name || !form.slug || form.price === undefined) return;
    try {
      if (editing) {
        await api.products.update(editing.id, {
          name: form.name,
          slug: form.slug,
          description: form.description,
          price: form.price,
          compare_at_price: form.compare_at_price,
          category_id: form.category_id,
          stock: form.stock,
          is_featured: form.is_featured,
          images: form.images,
        });
      } else {
        await api.products.create({
          name: form.name,
          slug: form.slug,
          description: form.description,
          price: form.price,
          compare_at_price: form.compare_at_price,
          category_id: form.category_id,
          stock: form.stock ?? 0,
          is_featured: form.is_featured ?? false,
          images: form.images ?? [],
        });
      }
      loadProducts();
      setModal(null);
    } catch (e) {
      alert(e instanceof Error ? e.message : "Failed");
    }
  }

  async function remove(id: number) {
    if (!confirm("Delete this product?")) return;
    try {
      await api.products.delete(id);
      loadProducts();
    } catch (e) {
      alert(e instanceof Error ? e.message : "Failed");
    }
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h1 className="font-serif text-2xl text-cream-100">Products</h1>
        <button
          type="button"
          onClick={openAdd}
          className="px-4 py-2 bg-gold-500 text-charcoal-900 font-medium rounded-lg hover:bg-gold-400"
        >
          Add product
        </button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-48 bg-charcoal-700 rounded-xl animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {products.map((p) => (
            <motion.div
              key={p.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="bg-charcoal-800 rounded-xl overflow-hidden border border-charcoal-700"
            >
              <div className="relative aspect-square">
                {p.images?.[0]?.url ? (
                  <Image src={p.images[0].url} alt={p.name} fill className="object-cover" sizes="300px" unoptimized />
                ) : (
                  <div className="absolute inset-0 bg-charcoal-700" />
                )}
              </div>
              <div className="p-4">
                <p className="font-medium text-cream-100 truncate">{p.name}</p>
                <p className="text-gold-400">${p.price.toFixed(2)} · Stock: {p.stock}</p>
                <div className="flex gap-2 mt-3">
                  <button
                    type="button"
                    onClick={() => openEdit(p)}
                    className="text-sm px-3 py-1 bg-charcoal-700 text-cream-100 rounded hover:bg-charcoal-600"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => remove(p.id)}
                    className="text-sm px-3 py-1 text-red-400 hover:bg-red-400/10 rounded"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-charcoal-900/80" onClick={() => setModal(null)}>
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-charcoal-800 rounded-2xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto border border-charcoal-700"
          >
            <h2 className="font-serif text-xl text-cream-100 mb-4">{editing ? "Edit product" : "Add product"}</h2>
            <div className="space-y-3">
              <input
                type="text"
                placeholder="Name"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                className="w-full px-4 py-2 rounded-lg bg-charcoal-700 border border-charcoal-600 text-cream-100"
              />
              <input
                type="text"
                placeholder="Slug"
                value={form.slug}
                onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
                className="w-full px-4 py-2 rounded-lg bg-charcoal-700 border border-charcoal-600 text-cream-100"
              />
              <textarea
                placeholder="Description"
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                rows={3}
                className="w-full px-4 py-2 rounded-lg bg-charcoal-700 border border-charcoal-600 text-cream-100 resize-none"
              />
              <input
                type="number"
                step="0.01"
                placeholder="Price"
                value={form.price || ""}
                onChange={(e) => setForm((f) => ({ ...f, price: Number(e.target.value) || 0 }))}
                className="w-full px-4 py-2 rounded-lg bg-charcoal-700 border border-charcoal-600 text-cream-100"
              />
              <input
                type="number"
                placeholder="Stock"
                value={form.stock ?? ""}
                onChange={(e) => setForm((f) => ({ ...f, stock: Number(e.target.value) || 0 }))}
                className="w-full px-4 py-2 rounded-lg bg-charcoal-700 border border-charcoal-600 text-cream-100"
              />
              <select
                value={form.category_id ?? ""}
                onChange={(e) => setForm((f) => ({ ...f, category_id: e.target.value ? Number(e.target.value) : undefined }))}
                className="w-full px-4 py-2 rounded-lg bg-charcoal-700 border border-charcoal-600 text-cream-100"
              >
                <option value="">No category</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
              <label className="flex items-center gap-2 text-cream-200">
                <input
                  type="checkbox"
                  checked={form.is_featured ?? false}
                  onChange={(e) => setForm((f) => ({ ...f, is_featured: e.target.checked }))}
                  className="rounded"
                />
                Featured
              </label>
              <div>
                <p className="text-sm text-cream-300/80 mb-1">Image URLs (one per line)</p>
                <textarea
                  value={(form.images ?? []).map((i) => i.url).join("\n")}
                  onChange={(e) => setForm((f) => ({
                    ...f,
                    images: e.target.value.split("\n").filter(Boolean).map((url, i) => ({ url, alt: "", sort_order: i })),
                  }))}
                  rows={3}
                  className="w-full px-4 py-2 rounded-lg bg-charcoal-700 border border-charcoal-600 text-cream-100 resize-none text-sm"
                />
              </div>
            </div>
            <div className="flex gap-2 mt-6">
              <button
                type="button"
                onClick={() => setModal(null)}
                className="flex-1 py-2 border border-charcoal-600 text-cream-200 rounded-lg hover:bg-charcoal-700"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={save}
                className="flex-1 py-2 bg-gold-500 text-charcoal-900 font-medium rounded-lg hover:bg-gold-400"
              >
                Save
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
