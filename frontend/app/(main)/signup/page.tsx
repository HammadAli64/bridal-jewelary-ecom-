"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useAuthStore } from "@/lib/store";
import { api } from "@/lib/api";

export default function SignupPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const setAuth = useAuthStore((s) => s.setAuth);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await api.auth.signup({ email, password, full_name: fullName, phone: phone || undefined });
      const token = res.access_token;
      if (!token) throw new Error("No token received");
      if (typeof window !== "undefined") {
        localStorage.setItem("token", token);
        setAuth(res.user, token);
        await new Promise((r) => setTimeout(r, 50));
      } else {
        setAuth(res.user, token);
      }
      router.push("/");
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Sign up failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1573408301185-9146fe634ad0?w=1920')] bg-cover bg-center opacity-10" />
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative w-full max-w-md"
      >
        <div className="bg-cream-50 rounded-2xl shadow-card-hover p-8 md:p-10 border border-gold-200/50">
          <h1 className="font-serif text-3xl text-charcoal-800 text-center mb-2">Create account</h1>
          <p className="text-charcoal-600 text-center text-sm mb-8">Join us for your perfect bridal look</p>
          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-red-600 text-sm text-center bg-red-50 py-2 rounded-lg"
              >
                {error}
              </motion.p>
            )}
            <div>
              <label className="block text-sm font-medium text-charcoal-700 mb-2">Full name</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                className="w-full px-4 py-3 rounded-xl border border-gold-200 bg-white focus:ring-2 focus:ring-gold-400 focus:border-gold-400 outline-none transition-all"
                placeholder="Jane Doe"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-charcoal-700 mb-2">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full px-4 py-3 rounded-xl border border-gold-200 bg-white focus:ring-2 focus:ring-gold-400 focus:border-gold-400 outline-none transition-all"
                placeholder="you@example.com"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-charcoal-700 mb-2">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                className="w-full px-4 py-3 rounded-xl border border-gold-200 bg-white focus:ring-2 focus:ring-gold-400 focus:border-gold-400 outline-none transition-all"
                placeholder="••••••••"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-charcoal-700 mb-2">Phone (optional)</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-gold-200 bg-white focus:ring-2 focus:ring-gold-400 focus:border-gold-400 outline-none transition-all"
                placeholder="+1 234 567 8900"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-gold-500 text-white font-medium rounded-xl hover:bg-gold-600 focus:ring-2 focus:ring-gold-400 focus:ring-offset-2 transition-colors disabled:opacity-70 disabled:cursor-not-allowed shadow-card"
            >
              {loading ? "Creating account..." : "Sign up"}
            </button>
          </form>
          <p className="mt-6 text-center text-sm text-charcoal-600">
            Already have an account?{" "}
            <Link href="/login" className="text-gold-600 font-medium hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
