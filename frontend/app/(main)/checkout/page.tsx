"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { useAuthStore, useCartStore } from "@/lib/store";
import { api, OrderCreatePayload } from "@/lib/api";

type Step = 1 | 2 | 3;

export default function CheckoutPage() {
  const router = useRouter();
  const token = useAuthStore((s) => s.token);
  const cart = useCartStore((s) => s.cart);
  const fetchCart = useCartStore((s) => s.fetchCart);
  const setCart = useCartStore((s) => s.setCart);

  const [step, setStep] = useState<Step>(1);
  const [form, setForm] = useState<OrderCreatePayload>({
    shipping_name: "",
    shipping_email: "",
    shipping_phone: "",
    shipping_address: "",
    shipping_city: "",
    shipping_postal_code: "",
    notes: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [orderId, setOrderId] = useState<number | null>(null);
  const [orderNumber, setOrderNumber] = useState("");

  useEffect(() => {
    if (!token) {
      router.replace("/login");
      return;
    }
    fetchCart();
  }, [token, router, fetchCart]);

  function updateForm(f: Partial<OrderCreatePayload>) {
    setForm((prev) => ({ ...prev, ...f }));
  }

  async function placeOrder() {
    if (!cart?.items.length) return;
    setLoading(true);
    setError("");
    try {
      const order = await api.orders.create(form);
      setOrderId(order.id);
      setOrderNumber(order.order_number);
      setCart(null);
      setStep(3);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Order failed");
    } finally {
      setLoading(false);
    }
  }

  if (!token) return null;
  if (cart === undefined) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20">
        <div className="h-64 bg-cream-200 rounded-2xl animate-pulse" />
      </div>
    );
  }

  if (!cart || cart.items.length === 0) {
    if (orderId !== null) {
      // Success view is below in step 3
    } else {
      return (
        <div className="max-w-lg mx-auto px-4 py-24 text-center">
          <h1 className="font-serif text-2xl text-charcoal-800">Your cart is empty</h1>
          <Link href="/products" className="mt-4 inline-block text-gold-600 hover:underline">
            Continue shopping
          </Link>
        </div>
      );
    }
  }

  // Step 3: Success
  if (step === 3 && orderNumber) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-lg mx-auto px-4 py-24 text-center"
      >
        <div className="bg-cream-50 rounded-2xl p-10 border border-gold-200/50 shadow-card">
          <div className="text-6xl mb-4">✓</div>
          <h1 className="font-serif text-3xl text-charcoal-800">Thank you for your order!</h1>
          <p className="text-charcoal-600 mt-2">Order number: <strong>{orderNumber}</strong></p>
          <p className="text-charcoal-600 mt-4 text-sm">
            A confirmation email has been sent. You will receive your order within 7–8 business days.
          </p>
          <Link
            href="/products"
            className="inline-block mt-8 px-8 py-4 bg-gold-500 text-white font-medium rounded-xl hover:bg-gold-600 transition-colors"
          >
            Continue shopping
          </Link>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="font-serif text-3xl text-charcoal-800 mb-8">Checkout</h1>

      {/* Step indicator */}
      <div className="flex items-center gap-4 mb-10">
        {[1, 2, 3].map((s) => (
          <div key={s} className="flex items-center gap-2">
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center font-medium ${
                step >= s ? "bg-gold-500 text-white" : "bg-cream-200 text-charcoal-500"
              }`}
            >
              {s}
            </div>
            {s < 3 && <div className="w-12 h-0.5 bg-cream-200" />}
          </div>
        ))}
        <span className="text-sm text-charcoal-600 ml-2">
          {step === 1 && "Shipping"}
          {step === 2 && "Review"}
          {step === 3 && "Confirmation"}
        </span>
      </div>

      <div className="grid lg:grid-cols-2 gap-10">
        <div>
          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="space-y-4"
              >
                <h2 className="font-serif text-xl text-charcoal-800">Shipping information</h2>
                <input
                  type="text"
                  placeholder="Full name *"
                  value={form.shipping_name}
                  onChange={(e) => updateForm({ shipping_name: e.target.value })}
                  required
                  className="w-full px-4 py-3 rounded-xl border border-gold-200 focus:ring-2 focus:ring-gold-400 outline-none"
                />
                <input
                  type="email"
                  placeholder="Email *"
                  value={form.shipping_email}
                  onChange={(e) => updateForm({ shipping_email: e.target.value })}
                  required
                  className="w-full px-4 py-3 rounded-xl border border-gold-200 focus:ring-2 focus:ring-gold-400 outline-none"
                />
                <input
                  type="tel"
                  placeholder="Phone *"
                  value={form.shipping_phone}
                  onChange={(e) => updateForm({ shipping_phone: e.target.value })}
                  required
                  className="w-full px-4 py-3 rounded-xl border border-gold-200 focus:ring-2 focus:ring-gold-400 outline-none"
                />
                <input
                  type="text"
                  placeholder="Address *"
                  value={form.shipping_address}
                  onChange={(e) => updateForm({ shipping_address: e.target.value })}
                  required
                  className="w-full px-4 py-3 rounded-xl border border-gold-200 focus:ring-2 focus:ring-gold-400 outline-none"
                />
                <div className="grid grid-cols-2 gap-4">
                  <input
                    type="text"
                    placeholder="City *"
                    value={form.shipping_city}
                    onChange={(e) => updateForm({ shipping_city: e.target.value })}
                    required
                    className="w-full px-4 py-3 rounded-xl border border-gold-200 focus:ring-2 focus:ring-gold-400 outline-none"
                  />
                  <input
                    type="text"
                    placeholder="Postal code *"
                    value={form.shipping_postal_code}
                    onChange={(e) => updateForm({ shipping_postal_code: e.target.value })}
                    required
                    className="w-full px-4 py-3 rounded-xl border border-gold-200 focus:ring-2 focus:ring-gold-400 outline-none"
                  />
                </div>
                <textarea
                  placeholder="Order notes (optional)"
                  value={form.notes ?? ""}
                  onChange={(e) => updateForm({ notes: e.target.value })}
                  rows={3}
                  className="w-full px-4 py-3 rounded-xl border border-gold-200 focus:ring-2 focus:ring-gold-400 outline-none resize-none"
                />
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="w-full py-3 bg-gold-500 text-white font-medium rounded-xl hover:bg-gold-600"
                >
                  Continue to review
                </button>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
              >
                <h2 className="font-serif text-xl text-charcoal-800 mb-4">Review your order</h2>
                <div className="space-y-2 text-charcoal-600">
                  <p><strong>Name:</strong> {form.shipping_name}</p>
                  <p><strong>Email:</strong> {form.shipping_email}</p>
                  <p><strong>Phone:</strong> {form.shipping_phone}</p>
                  <p><strong>Address:</strong> {form.shipping_address}, {form.shipping_city} {form.shipping_postal_code}</p>
                  {form.notes && <p><strong>Notes:</strong> {form.notes}</p>}
                </div>
                {error && <p className="mt-4 text-red-600 text-sm">{error}</p>}
                <div className="flex gap-4 mt-6">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="flex-1 py-3 border-2 border-gold-500 text-gold-600 font-medium rounded-xl"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={placeOrder}
                    disabled={loading}
                    className="flex-1 py-3 bg-gold-500 text-white font-medium rounded-xl hover:bg-gold-600 disabled:opacity-70"
                  >
                    {loading ? "Placing order..." : "Place order"}
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Order summary */}
        <div className="bg-cream-50 rounded-2xl p-6 border border-gold-200/50 h-fit">
          <h2 className="font-serif text-xl text-charcoal-800 mb-4">Order summary</h2>
          <ul className="space-y-3">
            {cart?.items.map((item) => (
              <li key={item.id} className="flex gap-3">
                <div className="relative w-16 h-16 rounded-lg overflow-hidden bg-cream-200 shrink-0">
                  {item.product.images?.[0]?.url && (
                    <Image src={item.product.images[0].url} alt={item.product.name} fill className="object-cover" sizes="64px" unoptimized />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-charcoal-800 truncate">{item.product.name}</p>
                  <p className="text-sm text-charcoal-500">Qty: {item.quantity} × ${item.product.price.toFixed(2)}</p>
                </div>
                <p className="font-medium text-charcoal-800">${(item.product.price * item.quantity).toFixed(2)}</p>
              </li>
            ))}
          </ul>
          <div className="mt-6 pt-4 border-t border-gold-200">
            <div className="flex justify-between text-charcoal-700">
              <span>Subtotal</span>
              <span>${cart?.total_price.toFixed(2) ?? "0.00"}</span>
            </div>
            <p className="text-sm text-charcoal-500 mt-2">Shipping calculated at checkout.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
