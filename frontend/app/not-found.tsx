import Link from "next/link";
import { motion } from "framer-motion";

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-cream-100">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center"
      >
        <p className="font-serif text-8xl md:text-9xl text-gold-300">404</p>
        <h1 className="font-serif text-2xl md:text-3xl text-charcoal-800 mt-4">Page not found</h1>
        <p className="text-charcoal-600 mt-2 max-w-md mx-auto">
          The page you’re looking for doesn’t exist or has been moved.
        </p>
        <Link
          href="/"
          className="inline-block mt-8 px-8 py-4 bg-gold-500 text-white font-medium rounded-xl hover:bg-gold-600 transition-colors"
        >
          Back to home
        </Link>
      </motion.div>
    </div>
  );
}
