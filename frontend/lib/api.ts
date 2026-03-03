const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

/** Optional getter set by app so API always uses current store token (avoids race after login). */
let storeTokenGetter: (() => string | null) | null = null;
export function setStoreTokenGetter(getter: () => string | null) {
  storeTokenGetter = getter;
}

/** Reads JWT: localStorage first (set immediately on login), then store, then persisted auth. */
export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  const direct = localStorage.getItem("token");
  if (direct) return direct;
  const fromStore = storeTokenGetter?.();
  if (fromStore) return fromStore;
  try {
    const raw = localStorage.getItem("auth");
    if (raw) {
      const data = JSON.parse(raw) as { state?: { token?: string | null } };
      const token = data?.state?.token;
      if (token) {
        localStorage.setItem("token", token);
        return token;
      }
    }
  } catch {
    // ignore
  }
  return null;
}

function getAdminToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("adminToken");
}

export const api = {
  async request<T>(
    path: string,
    options: RequestInit & { admin?: boolean; token?: string | null } = {}
  ): Promise<T> {
    const { admin, token: explicitToken, ...rest } = options;
    const token = admin
      ? getAdminToken()
      : (getToken() ?? (explicitToken !== undefined && explicitToken !== null ? explicitToken : null));
    const headers: HeadersInit = {
      "Content-Type": "application/json",
      ...((rest.headers as Record<string, string>) || {}),
    };
    const authToken = typeof token === "string" && token.length > 0 ? token : null;
    if (authToken) {
      (headers as Record<string, string>)["Authorization"] = `Bearer ${authToken}`;
      (headers as Record<string, string>)["X-Auth-Token"] = authToken;
    }
    const res = await fetch(`${API_BASE}${path}`, { ...rest, headers, credentials: "include" });
    // Do NOT clear token on 401 here. An earlier request (e.g. fetchCart) could 401 and wipe the
    // token before the user clicks Add to cart, causing a redirect to login. Token is only cleared on explicit logout.
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: res.statusText }));
      const msg = Array.isArray(err.detail) ? err.detail[0]?.msg || "Error" : err.detail || "Request failed";
      const e = new Error(msg) as Error & { status?: number };
      e.status = res.status;
      throw e;
    }
    return res.json();
  },

  // Auth
  auth: {
    signup: (data: { email: string; password: string; full_name: string; phone?: string }) =>
      api.request<{ access_token: string; user: User }>("/auth/signup", { method: "POST", body: JSON.stringify(data) }),
    login: (data: { email: string; password: string }) =>
      api.request<{ access_token: string; user: User }>("/auth/login", { method: "POST", body: JSON.stringify(data) }),
    me: () => api.request<User>("/auth/me"),
  },

  // Admin
  admin: {
    login: (data: { username: string; password: string }) =>
      api.request<{ access_token: string }>("/admin/login", { method: "POST", body: JSON.stringify(data), admin: true }),
    stats: () => api.request<AdminStats>("/admin/stats", { admin: true }),
    orders: (page = 1) => api.request<Order[]>("/admin/orders?page=" + page + "&per_page=20", { admin: true }),
    order: (id: number) => api.request<Order>("/admin/orders/" + id, { admin: true }),
    updateOrderStatus: (id: number, status: string) =>
      api.request("/admin/orders/" + id + "/status?status=" + encodeURIComponent(status), { method: "PATCH", admin: true }),
    users: () => api.request<UserListItem[]>("/admin/users", { admin: true }),
  },

  // Products
  products: {
    list: (params?: { page?: number; per_page?: number; category_id?: number; min_price?: number; max_price?: number; search?: string; sort?: string; featured_only?: boolean }) => {
      const sp = new URLSearchParams();
      if (params) Object.entries(params).forEach(([k, v]) => v !== undefined && sp.set(k, String(v)));
      return api.request<ProductListResponse>("/products?" + sp.toString());
    },
    featured: () => api.request<Product[]>("/products/featured"),
    get: (id: number) => api.request<Product>("/products/" + id),
    getBySlug: (slug: string) => api.request<Product>("/products/slug/" + slug),
    categories: () => api.request<Category[]>("/products/categories"),
    create: (data: ProductCreatePayload) => api.request<Product>("/products", { method: "POST", body: JSON.stringify(data) }),
    update: (id: number, data: Partial<ProductCreatePayload>) => api.request<Product>("/products/" + id, { method: "PUT", body: JSON.stringify(data) }),
    delete: (id: number) => api.request("/products/" + id, { method: "DELETE" }),
  },

  // Cart (pass token so it works right after login)
  cart: {
    get: (token?: string | null) => api.request<CartResponse>("/cart", { token }),
    add: (product_id: number, quantity = 1, token?: string | null) =>
      api.request("/cart/add?product_id=" + product_id + "&quantity=" + quantity, { method: "POST", token }),
    updateItem: (itemId: number, quantity: number, token?: string | null) =>
      api.request("/cart/items/" + itemId + "?quantity=" + quantity, { method: "PUT", token }),
    removeItem: (itemId: number, token?: string | null) =>
      api.request("/cart/items/" + itemId, { method: "DELETE", token }),
    clear: (token?: string | null) => api.request("/cart", { method: "DELETE", token }),
  },

  // Orders
  orders: {
    create: (data: OrderCreatePayload) => api.request<Order>("/orders", { method: "POST", body: JSON.stringify(data) }),
    myOrders: (page = 1) => api.request<{ orders: Order[]; total: number }>("/orders?page=" + page + "&per_page=10"),
    get: (id: number) => api.request<Order>("/orders/" + id),
  },

  // Reviews
  reviews: {
    list: (productId: number) => api.request<Review[]>("/reviews/product/" + productId),
    create: (data: { product_id: number; rating: number; comment?: string }) =>
      api.request<Review>("/reviews", { method: "POST", body: JSON.stringify(data) }),
  },
};

export interface User {
  id: number;
  email: string;
  full_name: string;
  phone?: string;
  created_at?: string;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  description?: string;
}

export interface ProductImage {
  id: number;
  product_id: number;
  url: string;
  alt?: string;
  sort_order: number;
}

export interface Product {
  id: number;
  name: string;
  slug: string;
  description?: string;
  price: number;
  compare_at_price?: number;
  category_id?: number;
  category?: Category;
  stock: number;
  is_featured: boolean;
  created_at?: string;
  images: ProductImage[];
}

export interface ProductListResponse {
  products: Product[];
  total: number;
  page: number;
  per_page: number;
}

export interface ProductCreatePayload {
  name: string;
  slug: string;
  description?: string;
  price: number;
  compare_at_price?: number;
  category_id?: number;
  stock?: number;
  is_featured?: boolean;
  images?: { url: string; alt?: string; sort_order?: number }[];
}

export interface CartItem {
  id: number;
  product_id: number;
  quantity: number;
  product: Product;
}

export interface CartResponse {
  id: number;
  items: CartItem[];
  total_items: number;
  total_price: number;
}

export interface OrderItem {
  id: number;
  order_id: number;
  product_id: number;
  product_name: string;
  quantity: number;
  unit_price: number;
}

export interface Order {
  id: number;
  order_number: string;
  status: string;
  shipping_name: string;
  shipping_email: string;
  shipping_phone: string;
  shipping_address: string;
  shipping_city: string;
  shipping_postal_code: string;
  notes?: string;
  total: number;
  created_at: string;
  items: OrderItem[];
}

export interface OrderCreatePayload {
  shipping_name: string;
  shipping_email: string;
  shipping_phone: string;
  shipping_address: string;
  shipping_city: string;
  shipping_postal_code: string;
  notes?: string;
}

export interface Review {
  id: number;
  product_id: number;
  user_id: number;
  rating: number;
  comment?: string;
  created_at: string;
}

export interface AdminStats {
  orders_count: number;
  products_count: number;
  users_count: number;
  total_revenue: number;
  orders_by_status: { status: string; count: number }[];
}

export interface UserListItem {
  id: number;
  email: string;
  full_name: string;
  created_at: string;
}
