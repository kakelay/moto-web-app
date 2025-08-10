"use client"

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { Product, CartItem } from './types'; // Import types from lib/types.ts

type CartState = {
  items: CartItem[];
  addItem: (product: Product, quantity?: number) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  getTotalItems: () => number;
  getTotalPrice: () => number;
};

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      addItem: (product, quantity = 1) => {
        set((state) => {
          const existingItem = state.items.find((item) => item.id === product.id);
          if (existingItem) {
            const newQuantity = existingItem.quantity + quantity;
            if (newQuantity > product.stock) {
              console.warn(`Cannot add more than available stock for ${product.name}`);
              return state;
            }
            return {
              items: state.items.map((item) =>
                item.id === product.id ? { ...item, quantity: newQuantity } : item
              ),
            };
          } else {
            if (quantity > product.stock) {
              console.warn(`Cannot add more than available stock for ${product.name}`);
              return state;
            }
            return { items: [...state.items, { ...product, quantity }] };
          }
        });
      },
      removeItem: (productId) => {
        set((state) => ({
          items: state.items.filter((item) => item.id !== productId),
        }));
      },
      updateQuantity: (productId, quantity) => {
        set((state) => ({
          items: state.items
            .map((item) => {
              if (item.id === productId) {
                if (quantity > item.stock) {
                  console.warn(`Cannot set quantity more than available stock for ${item.name}`);
                  return { ...item, quantity: item.stock };
                }
                return { ...item, quantity };
              }
              return item;
            })
            .filter((item) => item.quantity > 0),
        }));
      },
      clearCart: () => set({ items: [] }),
      getTotalItems: () => get().items.reduce((total, item) => total + item.quantity, 0),
      getTotalPrice: () => get().items.reduce((total, item) => total + item.price * item.quantity, 0),
    }),
    {
      name: 'motorcycle-ecommerce-cart-storage',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
