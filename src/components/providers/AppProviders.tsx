"use client";

import { SessionProvider, useSession } from "next-auth/react";
import { useEffect, useRef } from "react";
import { useCartStore } from "@/lib/stores/cart.store";
import { useWishlistStore } from "@/lib/stores/wishlist.store";
import type { CartItemDTO } from "@/types";

function CartSyncBridge() {
  const { data: session, status } = useSession();
  const hasCartHydrated = useCartStore((s) => s._hasHydrated);
  const syncedUserId = useCartStore((s) => s.syncedUserId);
  const hasWishlistHydrated = useWishlistStore((s) => s._hasHydrated);
  const wishlistSyncedUserId = useWishlistStore((s) => s.syncedUserId);
  const syncingRef = useRef(false);

  useEffect(() => {
    if (!hasCartHydrated || status === "loading") return;

    if (status === "unauthenticated") {
      if (syncedUserId !== null) {
        useCartStore.getState().clearCart();
        useCartStore.getState().setSyncedUserId(null);
      }
      return;
    }

    const userId = session?.user?.id;
    if (!userId || syncingRef.current) return;

    const runSync = async () => {
      syncingRef.current = true;
      try {
        if (syncedUserId !== userId) {
          const localItems = useCartStore.getState().items;
          const res = await fetch("/api/cart", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              mode: "merge",
              items: localItems.map((i) => ({
                productId: i.productId,
                variant: i.variant,
                quantity: i.quantity,
              })),
            }),
          });
          if (res.ok) {
            const data = (await res.json()) as { items?: CartItemDTO[] };
            useCartStore.getState().setItems(data.items ?? []);
            useCartStore.getState().setSyncedUserId(userId);
          }
        } else {
          const res = await fetch("/api/cart");
          if (res.ok) {
            const data = (await res.json()) as { items?: CartItemDTO[] };
            useCartStore.getState().setItems(data.items ?? []);
          }
        }
      } finally {
        syncingRef.current = false;
      }
    };

    void runSync();
  }, [hasCartHydrated, status, session?.user?.id, syncedUserId]);

  useEffect(() => {
    if (!hasWishlistHydrated || status === "loading") return;

    if (status === "unauthenticated") {
      if (wishlistSyncedUserId !== null) {
        useWishlistStore.getState().clearWishlist();
        useWishlistStore.getState().setSyncedUserId(null);
      }
      return;
    }

    const userId = session?.user?.id;
    if (!userId) return;

    const syncWishlist = async () => {
      if (wishlistSyncedUserId !== userId) {
        const localIds = useWishlistStore.getState().productIds;
        const res = await fetch("/api/wishlist", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ mode: "merge", productIds: localIds }),
        });
        if (res.ok) {
          const data = (await res.json()) as { productIds?: string[] };
          useWishlistStore.getState().setItems(data.productIds ?? []);
          useWishlistStore.getState().setSyncedUserId(userId);
        }
      } else {
        const res = await fetch("/api/wishlist");
        if (res.ok) {
          const data = (await res.json()) as { productIds?: string[] };
          useWishlistStore.getState().setItems(data.productIds ?? []);
        }
      }
    };

    void syncWishlist();
  }, [hasWishlistHydrated, status, session?.user?.id, wishlistSyncedUserId]);

  return null;
}

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <CartSyncBridge />
      {children}
    </SessionProvider>
  );
}
