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
        // Base brand colors (fallback values if CSS variables are not set)
        brand: {
          ivory: "var(--color-ivory, #FAF7F2)",
          rose: "var(--color-rose, #E8C4B8)",
          sage: "var(--color-sage, #C4D5C1)",
          blush: "var(--color-blush, #F0DDD7)",
          offwhite: "var(--color-offwhite, #FDF6EE)",
          charcoal: "var(--color-charcoal, #2C2C2C)",
        },
        // Functional mapped colors for dynamic admin theming
        primary: "var(--theme-primary, #E8C4B8)",     // Default: Dusty rose
        secondary: "var(--theme-secondary, #C4D5C1)", // Default: Sage green
        accent: "var(--theme-accent, #F0DDD7)",       // Default: Muted blush
        background: "var(--theme-background, #FAF7F2)",// Default: Soft ivory
        text: "var(--theme-text, #2C2C2C)",           // Default: Charcoal
      },
      fontFamily: {
        // We will map these CSS variables in layout.tsx to Google Fonts
        serif: ["var(--font-heading)", "serif"], // Cormorant Garamond
        sans: ["var(--font-body)", "sans-serif"], // DM Sans
      },
      keyframes: {
        "fade-in": {
          "0%": { opacity: "0", transform: "translateY(10px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "slide-in-right": {
          "0%": { transform: "translateX(100%)" },
          "100%": { transform: "translateX(0)" },
        },
      },
      animation: {
        "fade-in": "fade-in 0.5s ease-out forwards",
        "slide-in-right": "slide-in-right 0.3s ease-out forwards",
      },
    },
  },
  plugins: [],
};

export default config;