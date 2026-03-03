"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useAuthStore, useCartStore } from "@/lib/store";

const nav = [
  { href: "/", label: "Home" },
  { href: "/products", label: "Shop" },
];

export function Navbar() {
  const pathname = usePathname();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const cart = useCartStore((s) => s.cart);
  const totalItems = cart?.total_items ?? 0;

  return (
    <motion.header
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="sticky top-0 z-50 bg-cream-100/95 backdrop-blur-md border-b border-gold-200/50"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 md:h-20">
          <Link href="/" className="font-serif text-2xl md:text-3xl text-charcoal-800 hover:text-gold-600 transition-colors">
            Bridal Jewelry
          </Link>

          <nav className="hidden md:flex items-center gap-8">
            {nav.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                className={`font-medium transition-colors relative ${
                  pathname === href ? "text-gold-600" : "text-charcoal-600 hover:text-gold-500"
                }`}
              >
                {label}
                {pathname === href && (
                  <motion.span
                    layoutId="nav-underline"
                    className="absolute -bottom-1 left-0 right-0 h-0.5 bg-gold-500 rounded"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-4">
            {user ? (
              <>
                <span className="text-sm text-charcoal-600 hidden sm:inline">{user.full_name}</span>
                <button
                  onClick={logout}
                  className="text-sm text-charcoal-600 hover:text-gold-600 transition-colors"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="text-sm font-medium text-charcoal-600 hover:text-gold-600 transition-colors"
                >
                  Login
                </Link>
                <Link
                  href="/signup"
                  className="text-sm font-medium bg-gold-500 text-white px-4 py-2 rounded-full hover:bg-gold-600 transition-colors shadow-card"
                >
                  Sign up
                </Link>
              </>
            )}
            <Link
              href="/cart"
              className="relative p-2 text-charcoal-600 hover:text-gold-600 transition-colors"
              aria-label="Cart"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
              </svg>
              <AnimatePresence>
                {totalItems > 0 && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    className="absolute -top-0.5 -right-0.5 bg-gold-500 text-white text-xs font-bold min-w-[18px] h-[18px] rounded-full flex items-center justify-center"
                  >
                    {totalItems}
                  </motion.span>
                )}
              </AnimatePresence>
            </Link>
          </div>
        </div>
      </div>
    </motion.header>
  );
}
