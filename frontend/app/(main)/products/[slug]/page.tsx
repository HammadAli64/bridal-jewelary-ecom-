"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { api, Product, Review, getToken } from "@/lib/api";
import { useAuthStore, useCartStore } from "@/lib/store";

export default function ProductDetailPage() {
  const params = useParams();
  const slug = params.slug as string;
  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);
  const [addError, setAddError] = useState<string | null>(null);
  const router = useRouter();
  const token = useAuthStore((s) => s.token);
  const logout = useAuthStore((s) => s.logout);
  const fetchCart = useCartStore((s) => s.fetchCart);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    api.products
      .getBySlug(slug)
      .then((p) => {
        setProduct(p);
        setSelectedImageIndex(0);
        api.products.list({ category_id: p.category_id, per_page: 4 }).then((r) => setRelated(r.products.filter((x) => x.id !== p.id).slice(0, 4)));
        api.reviews.list(p.id).then(setReviews).catch(() => setReviews([]));
      })
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
  }, [slug]);

  async function addToCart() {
    if (!product) return;
    setAddError(null);
    setAdding(true);
    const token =
      (typeof window !== "undefined" ? localStorage.getItem("token") : null) ??
      useAuthStore.getState().token ??
      getToken();
    if (!token) {
      router.push("/login");
      setAdding(false);
      return;
    }
    try {
      await api.cart.add(product.id, 1, token);
      await fetchCart();
    } catch (err: unknown) {
      const status = (err as Error & { status?: number })?.status;
      if (status === 401) {
        setAddError("Session expired. Please log in again to add to cart.");
      } else {
        setAddError(err instanceof Error ? err.message : "Could not add to cart.");
      }
    } finally {
      setAdding(false);
    }
  }

  async function submitReview(e: React.FormEvent) {
    e.preventDefault();
    if (!product || !token || rating < 1) return;
    setSubmittingReview(true);
    try {
      await api.reviews.create({ product_id: product.id, rating, comment: comment || undefined });
      setReviews((prev) => [{ id: 0, product_id: product.id, user_id: 0, rating, comment: comment || undefined, created_at: new Date().toISOString() }, ...prev]);
      setRating(0);
      setComment("");
    } finally {
      setSubmittingReview(false);
    }
  }

  if (loading || !product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16">
        {loading ? (
          <div className="grid md:grid-cols-2 gap-12">
            <div className="aspect-square bg-cream-200 rounded-2xl animate-pulse" />
            <div className="space-y-4">
              <div className="h-10 bg-cream-200 rounded animate-pulse w-3/4" />
              <div className="h-6 bg-cream-200 rounded animate-pulse w-1/4" />
              <div className="h-24 bg-cream-200 rounded animate-pulse" />
            </div>
          </div>
        ) : (
          <div className="text-center py-20">
            <h1 className="font-serif text-2xl text-charcoal-800">Product not found</h1>
            <Link href="/products" className="mt-4 inline-block text-gold-600 hover:underline">
              Back to shop
            </Link>
          </div>
        )}
      </div>
    );
  }

  const images = product.images?.length ? product.images : [{ id: 0, product_id: product.id, url: "", alt: product.name, sort_order: 0 }];
  const mainImage = images[selectedImageIndex]?.url;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="grid md:grid-cols-2 gap-10 lg:gap-16"
      >
        {/* Gallery */}
        <div className="space-y-4">
          <div className="relative aspect-square rounded-2xl overflow-hidden bg-cream-200 shadow-card">
            {mainImage ? (
              <Image
                key={selectedImageIndex}
                src={mainImage}
                alt={product.name}
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, 50vw"
                priority
                unoptimized
              />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center text-charcoal-500">No image</div>
            )}
          </div>
          {images.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-2">
              {images.map((img, i) => (
                <button
                  key={img.id || i}
                  type="button"
                  onClick={() => setSelectedImageIndex(i)}
                  className={`relative shrink-0 w-20 h-20 rounded-xl overflow-hidden border-2 transition-colors ${
                    selectedImageIndex === i ? "border-gold-500" : "border-transparent"
                  }`}
                >
                  {img.url ? (
                    <Image src={img.url} alt={img.alt || product.name} fill className="object-cover" sizes="80px" unoptimized />
                  ) : (
                    <div className="w-full h-full bg-cream-300" />
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div>
          {product.category && (
            <Link
              href={"/products?category=" + product.category.slug}
              className="text-sm text-gold-600 hover:underline"
            >
              {product.category.name}
            </Link>
          )}
          <h1 className="font-serif text-3xl md:text-4xl text-charcoal-800 mt-2">{product.name}</h1>
          <div className="flex items-center gap-3 mt-4">
            <span className="text-2xl text-gold-600 font-medium">${product.price.toFixed(2)}</span>
            {product.compare_at_price && product.compare_at_price > product.price && (
              <span className="text-charcoal-500 line-through">${product.compare_at_price.toFixed(2)}</span>
            )}
          </div>
          <p className="text-charcoal-600 mt-6 leading-relaxed">{product.description}</p>
          <div className="mt-8 flex flex-wrap gap-4">
            <button
              type="button"
              onClick={addToCart}
              disabled={adding || product.stock < 1}
              className="px-8 py-4 bg-gold-500 text-white font-medium rounded-xl hover:bg-gold-600 transition-colors disabled:opacity-50 shadow-card"
            >
              {adding ? "Adding..." : product.stock < 1 ? "Out of stock" : "Add to cart"}
            </button>
            <Link
              href="/cart"
              className="px-8 py-4 border-2 border-gold-500 text-gold-600 font-medium rounded-xl hover:bg-gold-50 transition-colors inline-block"
            >
              View cart
            </Link>
          </div>
          {addError && (
            <p className="mt-4 text-amber-600 text-sm flex items-center gap-2">
              {addError}
              <Link href="/login" className="text-gold-600 font-medium hover:underline">
                Log in
              </Link>
            </p>
          )}

          {/* Reviews */}
          <section className="mt-12 pt-12 border-t border-gold-200">
            <h2 className="font-serif text-xl text-charcoal-800 mb-4">Reviews</h2>
            {token && (
              <form onSubmit={submitReview} className="mb-6">
                <div className="flex gap-2 mb-2">
                  {[1, 2, 3, 4, 5].map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setRating(r)}
                      className={`text-2xl ${rating >= r ? "text-gold-500" : "text-cream-300"}`}
                    >
                      ★
                    </button>
                  ))}
                </div>
                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Your review (optional)"
                  className="w-full px-4 py-2 rounded-xl border border-gold-200 focus:ring-2 focus:ring-gold-400 outline-none resize-none h-24"
                  rows={3}
                />
                <button
                  type="submit"
                  disabled={submittingReview || rating < 1}
                  className="mt-2 px-4 py-2 bg-gold-100 text-gold-700 rounded-lg hover:bg-gold-200 disabled:opacity-50"
                >
                  Submit review
                </button>
              </form>
            )}
            <ul className="space-y-4">
              {reviews.map((r) => (
                <li key={r.id} className="border-b border-cream-200 pb-4">
                  <div className="flex gap-2 text-gold-500">
                    {Array.from({ length: r.rating }).map((_, i) => (
                      <span key={i}>★</span>
                    ))}
                  </div>
                  {r.comment && <p className="text-charcoal-600 mt-1">{r.comment}</p>}
                  <p className="text-charcoal-500 text-sm mt-1">{new Date(r.created_at).toLocaleDateString()}</p>
                </li>
              ))}
              {reviews.length === 0 && !token && <p className="text-charcoal-500">No reviews yet. Sign in to leave one.</p>}
              {reviews.length === 0 && token && <p className="text-charcoal-500">No reviews yet. Be the first!</p>}
            </ul>
          </section>
        </div>
      </motion.div>

      {/* Related */}
      {related.length > 0 && (
        <section className="mt-20 pt-16 border-t border-gold-200">
          <h2 className="font-serif text-2xl text-charcoal-800 mb-8">Related products</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {related.map((p) => (
              <Link key={p.id} href={"/products/" + p.slug} className="group block">
                <div className="relative aspect-[3/4] rounded-2xl overflow-hidden bg-cream-200">
                  {p.images?.[0]?.url && (
                    <Image
                      src={p.images[0].url}
                      alt={p.name}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-300"
                      sizes="(max-width: 640px) 100vw, 25vw"
                    />
                  )}
                </div>
                <h3 className="font-serif text-lg text-charcoal-800 mt-3 group-hover:text-gold-600">{p.name}</h3>
                <p className="text-gold-600 font-medium">${p.price.toFixed(2)}</p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
