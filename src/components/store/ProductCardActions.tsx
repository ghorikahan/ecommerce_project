"use client";

import { Check, Heart, ShoppingCart } from "lucide-react";
import { useState } from "react";
import { useWishlistStore } from "@/lib/stores/wishlist.store";
import { useCartActions, useWishlistActions } from "@/hooks/useStoreActions";

interface ProductCardActionsProps {
  product: {
    _id: string;
    name: string;
    price: number;
    stock: number;
    image: string;
    defaultVariant: string;
  };
}

export function ProductCardActions({ product }: ProductCardActionsProps) {
  const { addItem } = useCartActions();
  const { toggleWishlist } = useWishlistActions();
  const wishlisted = useWishlistStore(
    (s) => s._hasHydrated && s.productIds.includes(product._id)
  );
  const [added, setAdded] = useState(false);

  const handleAdd = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (product.stock <= 0) return;
    await addItem({
      productId: product._id,
      name: product.name,
      price: product.price,
      image: product.image,
      variant: product.defaultVariant,
      stock: product.stock,
      quantity: 1,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 1200);
  };

  const handleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault();
    await toggleWishlist(product._id);
  };

  return (
    <div className="mt-3 flex items-center gap-2">
      <button
        type="button"
        onClick={handleAdd}
        disabled={product.stock <= 0}
        className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
          product.stock <= 0
            ? "cursor-not-allowed bg-surface-muted text-slate-400"
            : added
              ? "bg-emerald-600 text-white"
              : "bg-brand text-white hover:bg-brand-hover"
        }`}
      >
        {added ? (
          <>
            <Check className="h-3.5 w-3.5" />
            Added
          </>
        ) : (
          <>
            <ShoppingCart className="h-3.5 w-3.5" />
            {product.stock <= 0 ? "Out of Stock" : "Add to Cart"}
          </>
        )}
      </button>

      <button
        type="button"
        onClick={handleWishlist}
        aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
        className={`rounded-lg border p-2 transition-colors ${
          wishlisted
            ? "border-rose-200 bg-rose-50 text-rose-600"
            : "border-border-warm bg-white text-ink-muted hover:bg-surface-muted/60 hover:text-rose-600"
        }`}
      >
        <Heart className={`h-4 w-4 ${wishlisted ? "fill-rose-600" : ""}`} />
      </button>
    </div>
  );
}
