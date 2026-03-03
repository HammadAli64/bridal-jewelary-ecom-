"use client";

import { useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Product, getToken } from "@/lib/api";
import { useAuthStore, useCartStore } from "@/lib/store";
import { api } from "@/lib/api";
import { useState } from "react";

export function QuickViewModal({ product, onClose }: { product: Product; onClose: () => void }) {
  const router = useRouter();
  const [adding, setAdding] = useState(false);
  const logout = useAuthStore((s) => s.logout);
  const fetchCart = useCartStore((s) => s.fetchCart);
  const img = product.images?.[0]?.url;

  useEffect(() => {
    const onEscape = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onEscape);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onEscape);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  async function addToCart() {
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
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-charcoal-900/60"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          onClick={(e) => e.stopPropagation()}
          className="bg-cream-50 rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden flex flex-col md:flex-row"
        >
          <div className="relative w-full md:w-1/2 aspect-square">
            {img && (
              <Image src={img} alt={product.name} fill className="object-cover" sizes="400px" unoptimized />
            )}
          </div>
          <div className="relative p-6 flex flex-col justify-between">
            <button
              onClick={onClose}
              className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white shadow flex items-center justify-center text-charcoal-700 hover:bg-cream-200 text-xl"
              aria-label="Close"
            >
              ×
            </button>
            <div>
              <h2 className="font-serif text-2xl text-charcoal-800">{product.name}</h2>
              <p className="text-gold-600 font-medium mt-1">${product.price.toFixed(2)}</p>
              <p className="text-charcoal-600 text-sm mt-2 line-clamp-3">{product.description}</p>
            </div>
            <div className="mt-6 flex gap-3">
              <Link
                href={"/products/" + product.slug}
                className="flex-1 text-center py-3 border-2 border-gold-500 text-gold-600 font-medium rounded-xl hover:bg-gold-50 transition-colors"
              >
                View details
              </Link>
              <button
                onClick={addToCart}
                disabled={adding || product.stock < 1}
                className="flex-1 py-3 bg-gold-500 text-white font-medium rounded-xl hover:bg-gold-600 transition-colors disabled:opacity-50"
              >
                {adding ? "..." : "Add to cart"}
              </button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
