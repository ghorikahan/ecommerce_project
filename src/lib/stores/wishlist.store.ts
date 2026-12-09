"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

interface WishlistState {
  productIds: string[];
  syncedUserId: string | null;
  _hasHydrated: boolean;
  setHasHydrated: (state: boolean) => void;
  setSyncedUserId: (userId: string | null) => void;
  setItems: (ids: string[]) => void;
  addItem: (productId: string) => void;
  removeItem: (productId: string) => void;
  toggleItem: (productId: string) => void;
  isWishlisted: (productId: string) => boolean;
  clearWishlist: () => void;
}

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      productIds: [],
      syncedUserId: null,
      _hasHydrated: false,
      setHasHydrated: (state) => set({ _hasHydrated: state }),
      setSyncedUserId: (userId) => set({ syncedUserId: userId }),
      setItems: (ids) => set({ productIds: Array.from(new Set(ids)) }),
      addItem: (productId) =>
        set((state) =>
          state.productIds.includes(productId)
            ? state
            : { productIds: [...state.productIds, productId] }
        ),
      removeItem: (productId) =>
        set((state) => ({
          productIds: state.productIds.filter((id) => id !== productId),
        })),
      toggleItem: (productId) =>
        set((state) => ({
          productIds: state.productIds.includes(productId)
            ? state.productIds.filter((id) => id !== productId)
            : [...state.productIds, productId],
        })),
      isWishlisted: (productId) => get().productIds.includes(productId),
      clearWishlist: () => set({ productIds: [] }),
    }),
    {
      name: "indiamart-wishlist",
      partialize: (state) => ({
        productIds: state.productIds,
        syncedUserId: state.syncedUserId,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);
