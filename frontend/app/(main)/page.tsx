"use client";

import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { api, Product } from "@/lib/api";
import { ProductCard } from "@/components/ProductCard";
import dynamic from "next/dynamic";

const GSAPScrollSection = dynamic(
  () => import("@/components/GSAPScrollSection").then((m) => m.GSAPScrollSection),
  { ssr: false }
);

export default function HomePage() {
  const [featured, setFeatured] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.products.featured().then(setFeatured).catch(() => setFeatured([])).finally(() => setLoading(false));
  }, []);

  return (
    <>
      {/* Hero */}
      <section className="relative min-h-[85vh] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0">
          <Image
            src="https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=1920"
            alt="Bridal jewelry"
            fill
            className="object-cover"
            priority
            sizes="100vw"
            unoptimized
          />
          <div className="absolute inset-0 bg-charcoal-900/50" />
        </div>
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="relative z-10 text-center px-4"
        >
          <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl lg:text-7xl text-white drop-shadow-lg">
            Elegance for Your Day
          </h1>
          <p className="mt-4 text-cream-200 text-lg md:text-xl max-w-xl mx-auto">
            Discover handpicked bridal jewelry—timeless pieces for the modern bride.
          </p>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="mt-10 flex flex-wrap justify-center gap-4"
          >
            <Link
              href="/products"
              className="inline-block px-8 py-4 bg-gold-500 text-white font-medium rounded-full hover:bg-gold-400 transition-colors shadow-glow"
            >
              Shop Collection
            </Link>
            <Link
              href="/products?featured=1"
              className="inline-block px-8 py-4 border-2 border-white text-white font-medium rounded-full hover:bg-white/10 transition-colors"
            >
              Featured
            </Link>
          </motion.div>
        </motion.div>
      </section>

      {/* Featured slider */}
      <section className="py-16 md:py-24 px-4">
        <div className="max-w-7xl mx-auto">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="font-serif text-3xl md:text-4xl text-charcoal-800 text-center mb-12"
          >
            Featured Pieces
          </motion.h2>
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-80 bg-cream-200 rounded-2xl animate-pulse" />
              ))}
            </div>
          ) : (
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={{ visible: { transition: { staggerChildren: 0.1 } } }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
            >
              {featured.slice(0, 8).map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </motion.div>
          )}
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-center mt-10"
          >
            <Link
              href="/products"
              className="inline-block text-gold-600 font-medium hover:underline"
            >
              View all products →
            </Link>
          </motion.div>
        </div>
      </section>

      {/* GSAP scroll section */}
      <GSAPScrollSection />

      {/* Testimonials */}
      <section className="py-16 md:py-24 bg-gold-100/30 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="font-serif text-3xl text-charcoal-800 mb-10"
          >
            What Brides Say
          </motion.h2>
          <motion.blockquote
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="font-serif text-xl md:text-2xl text-charcoal-700 italic"
          >
            &ldquo;The pearl earrings were even more beautiful in person. Perfect for my wedding day.&rdquo;
          </motion.blockquote>
          <p className="mt-4 text-charcoal-600">— Sarah M.</p>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 md:py-24 px-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="max-w-4xl mx-auto text-center bg-charcoal-800 rounded-3xl p-12 md:p-16 text-cream-100"
        >
          <h2 className="font-serif text-3xl md:text-4xl text-gold-400">Ready to Shine?</h2>
          <p className="mt-4 text-cream-200/90">Create an account to save your favorites and checkout faster.</p>
          <Link
            href="/signup"
            className="inline-block mt-8 px-8 py-4 bg-gold-500 text-charcoal-900 font-medium rounded-full hover:bg-gold-400 transition-colors"
          >
            Get started
          </Link>
        </motion.div>
      </section>
    </>
  );
}
