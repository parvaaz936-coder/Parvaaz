import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Product } from '@/types';

export interface CartItem extends Product {
  cartItemId: string; // Unique ID for the cart (product.id + size)
  quantity: number;
  selectedSize: string;
}

interface CartState {
  items: CartItem[];
  isCartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addItem: (product: Product, size: string) => void;
  removeItem: (cartItemId: string) => void;
  updateQuantity: (cartItemId: string, quantity: number) => void;
  clearCart: () => void;
  getCartTotal: () => { subtotal: number; gst: number; total: number };
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      isCartOpen: false,

      openCart: () => set({ isCartOpen: true }),
      closeCart: () => set({ isCartOpen: false }),

      addItem: (product, size) => {
        const cartItemId = `${product.id}-${size}`;
        const currentItems = get().items;
        const existingItem = currentItems.find((item) => item.cartItemId === cartItemId);

        if (existingItem) {
          set({
            items: currentItems.map((item) =>
              item.cartItemId === cartItemId
                ? { ...item, quantity: item.quantity + 1 }
                : item
            ),
            isCartOpen: true,
          });
        } else {
          set({
            items: [...currentItems, { ...product, cartItemId, quantity: 1, selectedSize: size }],
            isCartOpen: true,
          });
        }
      },

      removeItem: (cartItemId) => {
        set({ items: get().items.filter((item) => item.cartItemId !== cartItemId) });
      },

      updateQuantity: (cartItemId, quantity) => {
        if (quantity < 1) return;
        set({
          items: get().items.map((item) =>
            item.cartItemId === cartItemId ? { ...item, quantity } : item
          ),
        });
      },

      clearCart: () => set({ items: [] }),

      getCartTotal: () => {
        const items = get().items;
        const subtotal = items.reduce(
          (total, item) => total + (item.discountPrice || item.price) * item.quantity,
          0
        );
        // Assuming 5% GST on apparel
        const gst = subtotal * 0.05; 
        const total = subtotal + gst;
        return { subtotal, gst, total };
      },
    }),
    {
      name: 'parvaaz-cart',
      partialize: (state) => ({ items: state.items }), // Only persist the items, not UI state
    }
  )
);