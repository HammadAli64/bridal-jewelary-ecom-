"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useAuthStore, useCartStore } from "@/lib/store";
import { api, getToken } from "@/lib/api";
import { CartItem } from "@/lib/api";

export default function CartPage() {
  const router = useRouter();
  const token = useAuthStore((s) => s.token);
  const cart = useCartStore((s) => s.cart);
  const fetchCart = useCartStore((s) => s.fetchCart);
  const [updating, setUpdating] = useState<number | null>(null);

  const [loaded, setLoaded] = useState(false);
  const logout = useAuthStore((s) => s.logout);
  const hasAuth = token ?? (typeof window !== "undefined" ? getToken() : null);
  useEffect(() => {
    if (!hasAuth) {
      router.replace("/login");
      return;
    }
    fetchCart()
      .then(() => setLoaded(true))
      .catch(() => {
        setLoaded(true);
        if (typeof window !== "undefined" && !getToken()) {
          logout();
          router.replace("/login");
        }
      });
  }, [hasAuth, token, router, fetchCart, logout]);

  const authToken = token ?? (typeof window !== "undefined" ? getToken() : null);
  async function updateQty(item: CartItem, delta: number) {
    const newQty = item.quantity + delta;
    if (newQty < 1) return;
    if (newQty > item.product.stock) return;
    setUpdating(item.id);
    try {
      await api.cart.updateItem(item.id, newQty, authToken ?? useAuthStore.getState().token ?? getToken());
      await fetchCart();
    } finally {
      setUpdating(null);
    }
  }

  async function remove(itemId: number) {
    setUpdating(itemId);
    try {
      await api.cart.removeItem(itemId, authToken ?? useAuthStore.getState().token ?? getToken());
      await fetchCart();
    } finally {
      setUpdating(null);
    }
  }

  if (!authToken) return null;
  if (!loaded) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20">
        <div className="h-64 bg-cream-200 rounded-2xl animate-pulse" />
      </div>
    );
  }

  if (!cart || cart.items.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-lg mx-auto px-4 py-24 text-center"
      >
        <div className="text-6xl mb-4">✨</div>
        <h1 className="font-serif text-3xl text-charcoal-800">Your cart is empty</h1>
        <p className="text-charcoal-600 mt-2">Add something beautiful from our collection.</p>
        <Link
          href="/products"
          className="inline-block mt-8 px-8 py-4 bg-gold-500 text-white font-medium rounded-xl hover:bg-gold-600 transition-colors"
        >
          Shop now
        </Link>
      </motion.div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <motion.h1
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="font-serif text-3xl text-charcoal-800 mb-8"
      >
        Shopping cart
      </motion.h1>

      <div className="space-y-6">
        <AnimatePresence mode="popLayout">
          {cart.items.map((item) => (
            <motion.div
              key={item.id}
              layout
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, x: -20 }}
              className="flex gap-6 p-4 rounded-2xl bg-cream-50 border border-gold-200/50 shadow-card"
            >
              <div className="relative w-24 h-24 md:w-32 md:h-32 shrink-0 rounded-xl overflow-hidden bg-cream-200">
                {item.product.images?.[0]?.url ? (
                  <Image
                    src={item.product.images[0].url}
                    alt={item.product.name}
                    fill
                    className="object-cover"
                    sizes="128px"
                    unoptimized
                  />
                ) : null}
              </div>
              <div className="flex-1 min-w-0">
                <Link href={"/products/" + item.product.slug} className="font-serif text-lg text-charcoal-800 hover:text-gold-600">
                  {item.product.name}
                </Link>
                <p className="text-gold-600 font-medium mt-1">${item.product.price.toFixed(2)}</p>
                <div className="flex items-center gap-3 mt-3">
                  <div className="flex items-center border border-gold-200 rounded-lg overflow-hidden">
                    <button
                      type="button"
                      onClick={() => updateQty(item, -1)}
                      disabled={updating === item.id || item.quantity <= 1}
                      className="w-10 h-10 flex items-center justify-center text-charcoal-600 hover:bg-gold-100 disabled:opacity-50"
                    >
                      −
                    </button>
                    <span className="w-10 text-center font-medium">{item.quantity}</span>
                    <button
                      type="button"
                      onClick={() => updateQty(item, 1)}
                      disabled={updating === item.id || item.quantity >= item.product.stock}
                      className="w-10 h-10 flex items-center justify-center text-charcoal-600 hover:bg-gold-100 disabled:opacity-50"
                    >
                      +
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => remove(item.id)}
                    disabled={updating === item.id}
                    className="text-red-600 text-sm hover:underline disabled:opacity-50"
                  >
                    Remove
                  </button>
                </div>
              </div>
              <div className="text-right shrink-0">
                <p className="font-medium text-charcoal-800">${(item.product.price * item.quantity).toFixed(2)}</p>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="mt-10 p-6 rounded-2xl bg-cream-50 border border-gold-200/50"
      >
        <div className="flex justify-between items-center">
          <span className="text-lg text-charcoal-700">Subtotal</span>
          <span className="font-serif text-2xl text-gold-600">${cart.total_price.toFixed(2)}</span>
        </div>
        <p className="text-sm text-charcoal-500 mt-2">Shipping calculated at checkout.</p>
        <Link
          href="/checkout"
          className="mt-6 block w-full py-4 bg-gold-500 text-white text-center font-medium rounded-xl hover:bg-gold-600 transition-colors"
        >
          Proceed to checkout
        </Link>
      </motion.div>
    </div>
  );
}
