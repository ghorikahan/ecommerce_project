"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CartItemDTO } from "@/types";

interface CartState {
  items: CartItemDTO[];
  syncedUserId: string | null;
  _hasHydrated: boolean;
  setHasHydrated: (state: boolean) => void;
  setSyncedUserId: (userId: string | null) => void;
  setItems: (items: CartItemDTO[]) => void;
  addItem: (item: Omit<CartItemDTO, "quantity"> & { quantity?: number }) => void;
  removeItem: (productId: string, variant: string) => void;
  increaseQuantity: (productId: string, variant: string) => void;
  decreaseQuantity: (productId: string, variant: string) => void;
  clearCart: () => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      syncedUserId: null,
      _hasHydrated: false,
      setHasHydrated: (state) => set({ _hasHydrated: state }),
      setSyncedUserId: (userId) => set({ syncedUserId: userId }),
      setItems: (items) => set({ items }),
      addItem: (incoming) =>
        set((state) => {
          if (incoming.stock <= 0) return state;
          const addQty = Math.max(1, incoming.quantity ?? 1);
          const existingIndex = state.items.findIndex(
            (i) =>
              i.productId === incoming.productId && i.variant === incoming.variant
          );

          if (existingIndex !== -1) {
            const updated = [...state.items];
            const current = updated[existingIndex];
            const nextQty = Math.min(incoming.stock, current.quantity + addQty);
            updated[existingIndex] = {
              ...current,
              price: incoming.price,
              stock: incoming.stock,
              image: incoming.image,
              name: incoming.name,
              quantity: Math.max(1, nextQty),
            };
            return { items: updated };
          }

          return {
            items: [
              ...state.items,
              {
                productId: incoming.productId,
                name: incoming.name,
                price: incoming.price,
                image: incoming.image,
                variant: incoming.variant,
                stock: incoming.stock,
                quantity: Math.min(incoming.stock, addQty),
              },
            ],
          };
        }),
      removeItem: (productId, variant) =>
        set((state) => ({
          items: state.items.filter(
            (i) => !(i.productId === productId && i.variant === variant)
          ),
        })),
      increaseQuantity: (productId, variant) =>
        set((state) => ({
          items: state.items.map((i) =>
            i.productId === productId && i.variant === variant
              ? { ...i, quantity: Math.min(i.stock, i.quantity + 1) }
              : i
          ),
        })),
      decreaseQuantity: (productId, variant) =>
        set((state) => ({
          items: state.items.map((i) =>
            i.productId === productId && i.variant === variant
              ? { ...i, quantity: Math.max(1, i.quantity - 1) }
              : i
          ),
        })),
      clearCart: () => set({ items: [] }),
    }),
    {
      name: "indiamart-cart",
      partialize: (state) => ({
        items: state.items,
        syncedUserId: state.syncedUserId,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);
