"use client";

import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";

const ADMIN_SLUG = "admin"; // custom slash URL

const nav = [
  { href: `/${ADMIN_SLUG}`, label: "Dashboard" },
  { href: `/${ADMIN_SLUG}/orders`, label: "Orders" },
  { href: `/${ADMIN_SLUG}/products`, label: "Products" },
  { href: `/${ADMIN_SLUG}/categories`, label: "Categories" },
  { href: `/${ADMIN_SLUG}/users`, label: "Users" },
];

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    const token = localStorage.getItem("adminToken");
    const isAdminRoute = pathname?.startsWith("/" + ADMIN_SLUG);
    const isLoginPage = pathname === "/" + ADMIN_SLUG + "/login";
    if (isAdminRoute && !isLoginPage && !token) {
      router.replace("/" + ADMIN_SLUG + "/login");
    }
  }, [mounted, pathname, router]);

  const isLoginPage = pathname === "/" + ADMIN_SLUG + "/login";

  if (isLoginPage) {
    return <>{children}</>;
  }

  function logout() {
    localStorage.removeItem("adminToken");
    router.replace("/" + ADMIN_SLUG + "/login");
  }

  return (
    <div className="min-h-screen bg-charcoal-900 flex">
      <aside className="w-64 shrink-0 bg-charcoal-800 border-r border-charcoal-700 p-6">
        <Link href={"/" + ADMIN_SLUG} className="font-serif text-xl text-gold-400">
          Admin
        </Link>
        <nav className="mt-8 space-y-2">
          {nav.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className={`block px-4 py-2 rounded-lg transition-colors ${
                pathname === href
                  ? "bg-gold-500/20 text-gold-400"
                  : "text-cream-200/80 hover:bg-charcoal-700 hover:text-white"
              }`}
            >
              {label}
            </Link>
          ))}
        </nav>
        <button
          onClick={logout}
          className="mt-8 w-full px-4 py-2 text-left text-cream-200/80 hover:bg-charcoal-700 rounded-lg"
        >
          Logout
        </button>
      </aside>
      <div className="flex-1 overflow-auto">
        <div className="p-8">{children}</div>
      </div>
    </div>
  );
}
