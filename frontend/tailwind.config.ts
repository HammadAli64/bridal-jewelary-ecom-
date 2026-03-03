import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        gold: {
          50: "#fdfbf7",
          100: "#f9f3e8",
          200: "#f0e4cc",
          300: "#e5d0a8",
          400: "#d4b574",
          500: "#c9a227",
          600: "#b8921f",
          700: "#9a7719",
          800: "#7d6016",
          900: "#5c4610",
        },
        cream: {
          50: "#fefdfb",
          100: "#fcf9f3",
          200: "#f8f2e8",
          300: "#f0e6d6",
        },
        charcoal: {
          400: "#6b5b4f",
          600: "#4a4038",
          800: "#2d2622",
          900: "#1a1715",
        },
      },
      fontFamily: {
        serif: ["var(--font-playfair)", "Georgia", "serif"],
        sans: ["var(--font-outfit)", "system-ui", "sans-serif"],
      },
      animation: {
        "fade-in": "fadeIn 0.5s ease-out",
        "slide-up": "slideUp 0.5s ease-out",
      },
      boxShadow: {
        glow: "0 0 40px -10px rgba(201, 162, 39, 0.3)",
        "glow-strong": "0 0 60px -5px rgba(201, 162, 39, 0.4)",
        card: "0 4px 24px rgba(0,0,0,0.06), 0 0 1px rgba(0,0,0,0.04)",
        "card-hover": "0 12px 40px rgba(0,0,0,0.1), 0 0 1px rgba(0,0,0,0.06)",
      },
    },
  },
  plugins: [],
};

export default config;
