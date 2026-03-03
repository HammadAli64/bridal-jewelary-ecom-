"use client";

import { useEffect } from "react";
import { setStoreTokenGetter } from "@/lib/api";
import { useAuthStore, useCartStore } from "@/lib/store";

export function Providers({ children }: { children: React.ReactNode }) {
  const fetchUser = useAuthStore((s) => s.fetchUser);
  const token = useAuthStore((s) => s.token);
  const fetchCart = useCartStore((s) => s.fetchCart);

  // So API always sees current token from store (fixes 401 right after login)
  useEffect(() => {
    setStoreTokenGetter(() => useAuthStore.getState().token);
  }, []);

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  useEffect(() => {
    if (!token) {
      useCartStore.getState().setCart(null);
      return;
    }
    // Small delay so login response and DB are fully committed before we hit /cart
    const t = setTimeout(() => fetchCart(), 100);
    return () => clearTimeout(t);
  }, [token, fetchCart]);

  return <>{children}</>;
}
