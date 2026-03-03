"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { api } from "@/lib/api";

export default function AdminLoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await api.admin.login({ username, password });
      if (typeof window !== "undefined") {
        localStorage.setItem("adminToken", res.access_token);
      }
      router.push("/admin");
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-charcoal-900 px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-sm"
      >
        <div className="bg-charcoal-800 rounded-2xl p-8 border border-charcoal-700">
          <h1 className="font-serif text-2xl text-gold-400 text-center mb-6">Admin login</h1>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <p className="text-red-400 text-sm text-center">{error}</p>
            )}
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Username"
              required
              className="w-full px-4 py-3 rounded-xl bg-charcoal-700 border border-charcoal-600 text-white placeholder-cream-300/50 focus:ring-2 focus:ring-gold-500 outline-none"
            />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              required
              className="w-full px-4 py-3 rounded-xl bg-charcoal-700 border border-charcoal-600 text-white placeholder-cream-300/50 focus:ring-2 focus:ring-gold-500 outline-none"
            />
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-gold-500 text-charcoal-900 font-medium rounded-xl hover:bg-gold-400 disabled:opacity-70"
            >
              {loading ? "Signing in..." : "Sign in"}
            </button>
          </form>
          <p className="mt-6 text-center text-cream-300/60 text-sm">
            Default: admin / admin123
          </p>
        </div>
      </motion.div>
    </div>
  );
}
