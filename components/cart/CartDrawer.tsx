"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { X, Minus, Plus, ShoppingBag } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useCartStore } from "@/lib/store/cartStore";

export default function CartDrawer() {
  const { isCartOpen, closeCart, items, removeItem, updateQuantity, getCartTotal } = useCartStore();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null; // Prevent hydration mismatch

  const { subtotal } = getCartTotal();

  const handleCheckout = () => {
    closeCart();
    router.push("/checkout");
  };

  return (
    <AnimatePresence>
      {isCartOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeCart}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50"
          />

          {/* Drawer */}
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "tween", duration: 0.4, ease: "easeInOut" }}
            className="fixed top-0 right-0 h-full w-full sm:w-[400px] bg-background z-50 shadow-2xl flex flex-col"
          >
            {/* Header */}
            <div className="flex justify-between items-center p-6 border-b border-brand-rose/30">
              <h2 className="font-serif text-2xl tracking-wide flex items-center gap-2">
                <ShoppingBag className="w-5 h-5" /> Your Cart
              </h2>
              <button onClick={closeCart} className="p-2 hover:text-primary transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Cart Items */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-hide">
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-text/50 space-y-4">
                  <ShoppingBag className="w-12 h-12 mb-2 opacity-20" />
                  <p className="uppercase tracking-widest text-sm">Your cart is empty</p>
                  <button onClick={closeCart} className="text-primary underline text-sm">Continue Shopping</button>
                </div>
              ) : (
                items.map((item) => (
                  <div key={item.cartItemId} className="flex gap-4">
                    <div className="relative w-20 h-28 bg-brand-ivory flex-shrink-0">
                      <Image src={item.images[0]} alt={item.name} fill className="object-cover" />
                    </div>
                    <div className="flex flex-col flex-1 justify-between py-1">
                      <div>
                        <div className="flex justify-between">
                          <h3 className="font-sans text-sm tracking-wide line-clamp-1">{item.name}</h3>
                          <button onClick={() => removeItem(item.cartItemId)} className="text-text/40 hover:text-red-500">
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                        <p className="text-xs text-text/60 mt-1 uppercase">Size: {item.selectedSize}</p>
                      </div>
                      <div className="flex justify-between items-center mt-2">
                        {/* Quantity Selector */}
                        <div className="flex items-center border border-text/20">
                          <button onClick={() => updateQuantity(item.cartItemId, item.quantity - 1)} className="px-2 py-1 hover:bg-text/5">
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="text-xs w-6 text-center">{item.quantity}</span>
                          <button onClick={() => updateQuantity(item.cartItemId, item.quantity + 1)} className="px-2 py-1 hover:bg-text/5">
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                        <span className="font-serif text-lg">
                          ₹{((item.discountPrice || item.price) * item.quantity).toLocaleString("en-IN")}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer */}
            {items.length > 0 && (
              <div className="border-t border-brand-rose/30 p-6 bg-brand-offwhite">
                <div className="flex justify-between mb-4 text-sm">
                  <span className="uppercase tracking-wider">Subtotal</span>
                  <span className="font-serif text-xl">₹{subtotal.toLocaleString("en-IN")}</span>
                </div>
                <p className="text-xs text-text/50 mb-6">Shipping & GST calculated at checkout.</p>
                <button
                  onClick={handleCheckout}
                  className="w-full bg-text text-background py-4 text-xs font-semibold uppercase tracking-widest hover:bg-primary hover:text-text transition-colors"
                >
                  Proceed to Checkout
                </button>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}