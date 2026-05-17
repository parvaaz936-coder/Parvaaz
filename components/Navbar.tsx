"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Search, ShoppingBag, User, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useCartStore } from "@/lib/store/cartStore";
import { useThemeConfig } from "@/components/ThemeProvider";

const NAV_LINKS = [
  { name: "Shop All", href: "/shop" },
  { name: "Kurtas", href: "/shop/kurtas" },
  { name: "Suits", href: "/shop/suits" },
  { name: "Dupattas", href: "/shop/dupattas" },
  { name: "Our Story", href: "/about" },
];

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);

  // Zustand Cart Store connections
  const { openCart, items } = useCartStore();
  
  // Calculate total items in cart (quantities combined)
  const cartItemsCount = items.reduce((total, item) => total + item.quantity, 0);

  // Theme config for announcement bar
  const { announcement } = useThemeConfig();

  useEffect(() => {
    setMounted(true);
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [pathname]);

  return (
    <>
      {/* Announcement Bar */}
      {announcement.show && (
        <div 
          className="px-4 py-2 text-center text-xs sm:text-sm font-medium uppercase tracking-widest flex justify-center items-center"
          style={{ backgroundColor: announcement.bgColor, color: announcement.textColor }}
        >
          <span>{announcement.text}</span>
        </div>
      )}

      {/* Main Navbar */}
      <header
        className={`sticky top-0 z-50 w-full transition-all duration-300 ${
          isScrolled ? "bg-background/90 backdrop-blur-md shadow-sm py-3" : "bg-background py-5"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex justify-between items-center">
          
          {/* Mobile Menu Button */}
          <button
            className="lg:hidden text-text p-1"
            onClick={() => setIsMobileMenuOpen(true)}
            aria-label="Open Menu"
          >
            <Menu className="w-6 h-6" strokeWidth={1.5} />
          </button>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex gap-8 items-center flex-1">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                className={`text-sm tracking-wide uppercase transition-colors hover:text-primary ${
                  pathname === link.href ? "text-primary font-medium" : "text-text"
                }`}
              >
                {link.name}
              </Link>
            ))}
          </nav>

          {/* Brand Logo */}
          <Link href="/" className="text-3xl sm:text-4xl font-serif tracking-widest text-center flex-1 lg:flex-none">
            Parvaaz
          </Link>

          {/* Icons (Search, User, Cart) */}
          <div className="flex gap-4 sm:gap-6 items-center justify-end flex-1">
            <button aria-label="Search" className="hidden sm:block hover:text-primary transition-colors">
              <Search className="w-5 h-5" strokeWidth={1.5} />
            </button>
            <Link href="/account" aria-label="Account" className="hover:text-primary transition-colors">
              <User className="w-5 h-5" strokeWidth={1.5} />
            </Link>
            
            {/* CART BUTTON triggers Zustand Store */}
            <button 
              onClick={openCart} 
              aria-label="Cart" 
              className="relative hover:text-primary transition-colors group"
            >
              <ShoppingBag className="w-5 h-5" strokeWidth={1.5} />
              {mounted && cartItemsCount > 0 && (
                <span className="absolute -top-1.5 -right-2 bg-text text-background text-[10px] font-bold h-4 w-4 rounded-full flex items-center justify-center group-hover:bg-primary transition-colors">
                  {cartItemsCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Menu Drawer */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/20 backdrop-blur-sm z-50 lg:hidden"
              onClick={() => setIsMobileMenuOpen(false)}
            />
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "tween", duration: 0.3 }}
              className="fixed top-0 left-0 h-full w-[80%] max-w-sm bg-background z-50 shadow-xl flex flex-col lg:hidden"
            >
              <div className="flex justify-between items-center p-6 border-b border-brand-rose/30">
                <span className="font-serif text-2xl tracking-widest">Parvaaz</span>
                <button onClick={() => setIsMobileMenuOpen(false)} className="p-1 text-text/70 hover:text-text">
                  <X className="w-6 h-6" strokeWidth={1.5} />
                </button>
              </div>
              <nav className="flex flex-col px-6 py-8 gap-6 flex-grow overflow-y-auto">
                {NAV_LINKS.map((link) => (
                  <Link
                    key={link.name}
                    href={link.href}
                    className="text-lg tracking-wide uppercase text-text/80 hover:text-primary transition-colors"
                  >
                    {link.name}
                  </Link>
                ))}
              </nav>
              <div className="p-6 border-t border-brand-rose/30 bg-brand-offwhite">
                <Link href="/track-order" className="block w-full text-center py-3 border border-text text-sm uppercase tracking-wider hover:bg-text hover:text-background transition-colors">
                  Track Order
                </Link>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}