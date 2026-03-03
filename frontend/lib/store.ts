import { create } from "zustand";
import { persist } from "zustand/middleware";
import { api, User, CartResponse, getToken } from "./api";

interface AuthState {
  user: User | null;
  token: string | null;
  setAuth: (user: User | null, token: string | null) => void;
  logout: () => void;
  fetchUser: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      setAuth: (user, token) => {
        if (token && typeof window !== "undefined") localStorage.setItem("token", token);
        else if (typeof window !== "undefined") localStorage.removeItem("token");
        set({ user, token });
      },
      logout: () => {
        if (typeof window !== "undefined") localStorage.removeItem("token");
        set({ user: null, token: null });
      },
      fetchUser: async () => {
        const token = typeof window !== "undefined" ? getToken() : null;
        if (!token) return;
        try {
          const user = await api.auth.me();
          set({ user, token });
        } catch {
          set({ user: null, token: null });
          if (typeof window !== "undefined") localStorage.removeItem("token");
        }
      },
    }),
    {
      name: "auth",
      partialize: (s) => ({ token: s.token, user: s.user }),
      onRehydrateStorage: () => (state) => {
        // Keep localStorage "token" in sync so API client always finds it
        if (state?.token && typeof window !== "undefined") {
          localStorage.setItem("token", state.token);
        }
      },
    }
  )
);

interface CartState {
  cart: CartResponse | null;
  setCart: (c: CartResponse | null) => void;
  fetchCart: () => Promise<void>;
}

export const useCartStore = create<CartState>()((set) => ({
  cart: null,
  setCart: (cart) => set({ cart }),
  fetchCart: async () => {
    try {
      const token = getToken() ?? useAuthStore.getState().token;
      const cart = await api.cart.get(token);
      set({ cart });
    } catch {
      set({ cart: null });
    }
  },
}));
