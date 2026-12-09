"use client";

import { useSession } from "next-auth/react";
import { useCallback } from "react";
import { useCartStore } from "@/lib/stores/cart.store";
import { useWishlistStore } from "@/lib/stores/wishlist.store";
import type { CartItemDTO } from "@/types";

async function persistCartToServer(items: CartItemDTO[]) {
  try {
    const res = await fetch("/api/cart", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        mode: "replace",
        items: items.map((i) => ({
          productId: i.productId,
          variant: i.variant,
          quantity: i.quantity,
        })),
      }),
    });
    if (res.ok) {
      const data = (await res.json()) as { items?: CartItemDTO[] };
      if (data.items) {
        useCartStore.getState().setItems(data.items);
      }
    }
  } catch {
    // Keep optimistic Zustand state if network fails transiently
  }
}

async function persistWishlistToServer(productIds: string[]) {
  try {
    await fetch("/api/wishlist", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mode: "replace", productIds }),
    });
  } catch {
    // Ignore transient network errors
  }
}

export function useCartActions() {
  const { status } = useSession();
  const isAuthenticated = status === "authenticated";

  const addItem = useCallback(
    async (item: Omit<CartItemDTO, "quantity"> & { quantity?: number }) => {
      useCartStore.getState().addItem(item);
      if (isAuthenticated) {
        await persistCartToServer(useCartStore.getState().items);
      }
    },
    [isAuthenticated]
  );

  const removeItem = useCallback(
    async (productId: string, variant: string) => {
      useCartStore.getState().removeItem(productId, variant);
      if (isAuthenticated) {
        await persistCartToServer(useCartStore.getState().items);
      }
    },
    [isAuthenticated]
  );

  const increaseQuantity = useCallback(
    async (productId: string, variant: string) => {
      useCartStore.getState().increaseQuantity(productId, variant);
      if (isAuthenticated) {
        await persistCartToServer(useCartStore.getState().items);
      }
    },
    [isAuthenticated]
  );

  const decreaseQuantity = useCallback(
    async (productId: string, variant: string) => {
      useCartStore.getState().decreaseQuantity(productId, variant);
      if (isAuthenticated) {
        await persistCartToServer(useCartStore.getState().items);
      }
    },
    [isAuthenticated]
  );

  const clearCart = useCallback(async () => {
    useCartStore.getState().clearCart();
    if (isAuthenticated) {
      await persistCartToServer([]);
    }
  }, [isAuthenticated]);

  return {
    addItem,
    removeItem,
    increaseQuantity,
    decreaseQuantity,
    clearCart,
  };
}

export function useWishlistActions() {
  const { status } = useSession();
  const isAuthenticated = status === "authenticated";

  const toggleWishlist = useCallback(
    async (productId: string) => {
      useWishlistStore.getState().toggleItem(productId);
      if (isAuthenticated) {
        await persistWishlistToServer(useWishlistStore.getState().productIds);
      }
    },
    [isAuthenticated]
  );

  const removeWishlistItem = useCallback(
    async (productId: string) => {
      useWishlistStore.getState().removeItem(productId);
      if (isAuthenticated) {
        await persistWishlistToServer(useWishlistStore.getState().productIds);
      }
    },
    [isAuthenticated]
  );

  return { toggleWishlist, removeWishlistItem };
}
