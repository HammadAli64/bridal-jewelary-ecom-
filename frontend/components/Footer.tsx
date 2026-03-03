"use client";

import Link from "next/link";
import { motion } from "framer-motion";

const links = [
  { href: "/products", label: "Shop All" },
  { href: "/products?category=necklaces", label: "Necklaces" },
  { href: "/products?category=earrings", label: "Earrings" },
  { href: "/products?category=bracelets", label: "Bracelets" },
];

export function Footer() {
  return (
    <motion.footer
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true }}
      className="bg-charcoal-900 text-cream-100 mt-24"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          <div>
            <Link href="/" className="font-serif text-2xl text-gold-400">
              Bridal Jewelry
            </Link>
            <p className="mt-4 text-cream-200/90 text-sm leading-relaxed">
              Elegant jewelry for your special day. Handpicked pieces for the modern bride.
            </p>
          </div>
          <div>
            <h3 className="font-serif text-lg text-gold-300 mb-4">Quick Links</h3>
            <ul className="space-y-2">
              {links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-cream-200/90 hover:text-gold-400 transition-colors text-sm">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div suppressHydrationWarning>
            <h3 className="font-serif text-lg text-gold-300 mb-4">Newsletter</h3>
            <p className="text-cream-200/90 text-sm mb-4">
              Subscribe for exclusive offers and new arrivals.
            </p>
            <form
              className="flex gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                const form = e.currentTarget;
                const email = (form.querySelector('input[name="email"]') as HTMLInputElement)?.value;
                if (email) alert("Thank you for subscribing! We'll be in touch.");
              }}
            >
              <input
                type="email"
                name="email"
                placeholder="Your email"
                className="flex-1 bg-charcoal-800 border border-charcoal-600 rounded-lg px-4 py-2 text-sm text-white placeholder-cream-300/50 focus:outline-none focus:ring-2 focus:ring-gold-500"
                suppressHydrationWarning
              />
              <button
                type="submit"
                className="px-4 py-2 bg-gold-500 text-charcoal-900 font-medium rounded-lg hover:bg-gold-400 transition-colors"
                suppressHydrationWarning
              >
                Subscribe
              </button>
            </form>
          </div>
        </div>
        <div className="mt-12 pt-8 border-t border-charcoal-700 text-center text-cream-300/70 text-sm" suppressHydrationWarning>
          © {new Date().getFullYear()} Bridal Jewelry. All rights reserved.
        </div>
      </div>
    </motion.footer>
  );
}
