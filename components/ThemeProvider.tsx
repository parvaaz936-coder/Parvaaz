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
    mediaType: "image" as "image" | "video",
    image: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?q=80&w=2000&auto=format&fit=crop",
    video: "",
  },
  ourStory: {
    headline: "Rooted in heritage,\ndesigned for flight.",
    text: "Parvaaz, meaning 'flight', embodies the spirit of the modern woman — elegant, free, and grounded in her roots. Each piece is meticulously handcrafted by artisans in Lucknow, carrying forward centuries of traditional Chikankari embroidery upon fabrics that breathe and move with you.",
    mediaType: "image" as "image" | "video",
    image: "https://images.unsplash.com/photo-1558171813-4c088753af8f?q=80&w=800&auto=format&fit=crop",
    video: "",
  },
  featuredCategories: [
    { name: "Kurtas", href: "/shop/kurtas", image: "https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?q=80&w=800&auto=format&fit=crop" },
    { name: "Suit Sets", href: "/shop/suits", image: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?q=80&w=800&auto=format&fit=crop" },
    { name: "Sarees", href: "/shop/sarees", image: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?q=80&w=800&auto=format&fit=crop" },
    { name: "Dupattas", href: "/shop/dupattas", image: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?q=80&w=800&auto=format&fit=crop" },
  ],
  sections: {
    categories: true,
    newArrivals: true,
    story: true,
    instagram: true,
  }
};

type ThemeConfig = typeof DEFAULT_CONFIG & { ready: boolean };

const ThemeContext = createContext<ThemeConfig>({ ...DEFAULT_CONFIG, ready: false });

export const useThemeConfig = () => useContext(ThemeContext);

export default function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [config, setConfig] = useState<ThemeConfig>({ ...DEFAULT_CONFIG, ready: false });

  useEffect(() => {
    // Listen to real-time changes from Firestore
    let unsub = () => {};
    
    try {
      unsub = onSnapshot(doc(db, "siteConfig", "global"), (docSnap) => {
        if (docSnap.exists()) {
          const data = docSnap.data() as typeof DEFAULT_CONFIG;
          setConfig({ ...data, ready: true });
          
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
      }, (error) => {
        console.error("Firebase onSnapshot error:", error);
      });
    } catch (error) {
      console.error("Failed to setup Firebase listener:", error);
    }

    return () => unsub();
  }, []);

  const value = config;

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
}