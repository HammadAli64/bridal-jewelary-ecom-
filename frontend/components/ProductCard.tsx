"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Product, getToken } from "@/lib/api";
import { useAuthStore } from "@/lib/store";
import { api } from "@/lib/api";
import { useCartStore } from "@/lib/store";
import { QuickViewModal } from "./QuickViewModal";

const cardVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

export function ProductCard({ product }: { product: Product }) {
  const router = useRouter();
  const [quickView, setQuickView] = useState(false);
  const [adding, setAdding] = useState(false);
  const logout = useAuthStore((s) => s.logout);
  const fetchCart = useCartStore((s) => s.fetchCart);
  const img = product.images?.[0]?.url;

  async function addToCart(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    setAdding(true);
    const token =
      (typeof window !== "undefined" ? localStorage.getItem("token") : null) ??
      useAuthStore.getState().token ??
      getToken();
    if (!token) {
      router.push("/login");
      setAdding(false);
      return;
    }
    try {
      await api.cart.add(product.id, 1, token);
      await fetchCart();
    } catch (err: unknown) {
      const status = (err as Error & { status?: number })?.status;
      if (status === 401) {
        logout();
        router.push("/login");
      }
    } finally {
      setAdding(false);
    }
  }

  return (
    <>
      <motion.div variants={cardVariants} className="group">
        <Link href={"/products/" + product.slug} className="block">
          <div className="relative aspect-[3/4] rounded-2xl overflow-hidden bg-cream-200 shadow-card hover:shadow-card-hover transition-all duration-300">
            {img ? (
              <motion.div
                className="absolute inset-0"
                whileHover={{ scale: 1.05 }}
                transition={{ duration: 0.4 }}
              >
                <Image
                  src={img}
                  alt={product.name}
                  fill
                  className="object-cover"
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  unoptimized
                />
              </motion.div>
            ) : (
              <div className="absolute inset-0 bg-cream-300" />
            )}
            {product.compare_at_price && product.compare_at_price > product.price && (
              <span className="absolute top-3 left-3 bg-gold-500 text-white text-xs font-medium px-2 py-1 rounded">
                Sale
              </span>
            )}
            <div className="absolute inset-0 bg-charcoal-900/0 group-hover:bg-charcoal-900/20 transition-colors flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100">
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  setQuickView(true);
                }}
                className="px-4 py-2 bg-white/90 text-charcoal-800 rounded-full text-sm font-medium hover:bg-white transition-colors"
              >
                Quick view
              </button>
              <button
                type="button"
                onClick={addToCart}
                disabled={adding || product.stock < 1}
                className="px-4 py-2 bg-gold-500 text-white rounded-full text-sm font-medium hover:bg-gold-600 transition-colors disabled:opacity-50"
              >
                {adding ? "..." : "Add to cart"}
              </button>
            </div>
          </div>
          <div className="mt-4">
            <h3 className="font-serif text-lg text-charcoal-800 group-hover:text-gold-600 transition-colors">
              {product.name}
            </h3>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-gold-600 font-medium">${product.price.toFixed(2)}</span>
              {product.compare_at_price && product.compare_at_price > product.price && (
                <span className="text-charcoal-500 line-through text-sm">${product.compare_at_price.toFixed(2)}</span>
              )}
            </div>
          </div>
        </Link>
      </motion.div>
      {quickView && (
        <QuickViewModal product={product} onClose={() => setQuickView(false)} />
      )}
    </>
  );
}
