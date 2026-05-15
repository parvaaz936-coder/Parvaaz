"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { doc, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";

// Default configuration matching the original Parvaaz brand guidelines
export const DEFAULT_CONFIG = {
  colors: {
    primary: "#E8C4B8",     // Dusty Rose
    secondary: "#C4D5C1",   // Sage
    accent: "#F0DDD7",      // Blush
    background: "#FAF7F2",  // Ivory
    text: "#2C2C2C",        // Charcoal
  },
  typography: {
    heading: "'Cormorant Garamond', serif",
    body: "'DM Sans', sans-serif",
  },
  announcement: {
    show: true,
    text: "Free Shipping on orders above ₹1,999",
    bgColor: "#E8C4B8",
    textColor: "#2C2C2C",
  },
  hero: {
    headline: "Timeless Elegance in Every Thread",
    subheadline: "The Artisan Edit",
    ctaText: "Shop the Collection",
    ctaLink: "/shop",
    image: "https://images.unsplash.com/photo-1583391733958-650bac5bb148?q=80&w=2000&auto=format&fit=crop",
  },
  sections: {
    categories: true,
    newArrivals: true,
    story: true,
    instagram: true,
  }
};

const ThemeContext = createContext(DEFAULT_CONFIG);

export const useThemeConfig = () => useContext(ThemeContext);

export default function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [config, setConfig] = useState(DEFAULT_CONFIG);

  useEffect(() => {
    // Listen to real-time changes from Firestore
    const unsub = onSnapshot(doc(db, "siteConfig", "global"), (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data() as typeof DEFAULT_CONFIG;
        setConfig(data);
        
        // Inject CSS Variables dynamically
        const root = document.documentElement;
        if (data.colors) {
          root.style.setProperty("--theme-primary", data.colors.primary);
          root.style.setProperty("--theme-secondary", data.colors.secondary);
          root.style.setProperty("--theme-accent", data.colors.accent);
          root.style.setProperty("--theme-background", data.colors.background);
          root.style.setProperty("--theme-text", data.colors.text);
        }
        if (data.typography) {
          root.style.setProperty("--font-heading", data.typography.heading);
          root.style.setProperty("--font-body", data.typography.body);
        }
      }
    });

    return () => unsub();
  }, []);

  return (
    <ThemeContext.Provider value={config}>
      {children}
    </ThemeContext.Provider>
  );
}