"use client";

import { useRouter } from "next/navigation";
import { ArrowLeft, Check, Heart, Minus, Plus, ShoppingCart } from "lucide-react";
import { useState } from "react";
import { useWishlistStore } from "@/lib/stores/wishlist.store";
import { useCartActions, useWishlistActions } from "@/hooks/useStoreActions";
import type { ProductDTO } from "@/types";

export function ProductDetailActions({ product }: { product: ProductDTO }) {
  const router = useRouter();
  const { addItem } = useCartActions();
  const { toggleWishlist } = useWishlistActions();
  const wishlisted = useWishlistStore(
    (s) => s._hasHydrated && s.productIds.includes(product._id)
  );

  const variants = product.variants.length > 0 ? product.variants : ["Standard"];
  const [selectedVariant, setSelectedVariant] = useState(variants[0]);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  const isOutOfStock = product.stock <= 0;
  const maxQty = Math.max(1, product.stock);

  const handleAddToCart = async () => {
    if (isOutOfStock) return;
    await addItem({
      productId: product._id,
      name: product.name,
      price: product.price,
      image: product.images[0] || "/images/indiamart-logo.png",
      variant: selectedVariant,
      stock: product.stock,
      quantity,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  return (
    <div className="space-y-5">
      <div>
        <span className="block text-xs font-semibold uppercase tracking-wide text-ink-muted">
          Select Variant
        </span>
        <div className="mt-2 flex flex-wrap gap-2">
          {variants.map((variant) => (
            <button
              key={variant}
              type="button"
              onClick={() => setSelectedVariant(variant)}
              className={`rounded-lg border px-3.5 py-2 text-sm font-medium transition-colors ${
                selectedVariant === variant
                  ? "border-brand bg-brand-soft text-brand-hover"
                  : "border-border-warm bg-white text-slate-700 hover:bg-surface-muted/60"
              }`}
            >
              {variant}
            </button>
          ))}
        </div>
      </div>

      <div>
        <span className="block text-xs font-semibold uppercase tracking-wide text-ink-muted">
          Quantity
        </span>
        <div className="mt-2 inline-flex items-center rounded-lg border border-border-warm bg-white">
          <button
            type="button"
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            disabled={isOutOfStock || quantity <= 1}
            aria-label="Decrease quantity"
            className="p-2.5 text-ink-muted hover:bg-surface-muted/60 disabled:opacity-40"
          >
            <Minus className="h-4 w-4" />
          </button>
          <span className="min-w-10 text-center text-sm font-semibold text-ink">
            {isOutOfStock ? 0 : quantity}
          </span>
          <button
            type="button"
            onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
            disabled={isOutOfStock || quantity >= maxQty}
            aria-label="Increase quantity"
            className="p-2.5 text-ink-muted hover:bg-surface-muted/60 disabled:opacity-40"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          onClick={handleAddToCart}
          disabled={isOutOfStock}
          className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold transition-colors ${
            isOutOfStock
              ? "cursor-not-allowed bg-slate-200 text-ink-muted"
              : added
                ? "bg-emerald-600 text-white"
                : "bg-brand text-white hover:bg-brand-hover"
          }`}
        >
          {added ? (
            <>
              <Check className="h-4 w-4" />
              Added to Cart
            </>
          ) : (
            <>
              <ShoppingCart className="h-4 w-4" />
              {isOutOfStock ? "Out of Stock" : "Add to Cart"}
            </>
          )}
        </button>

        <button
          type="button"
          onClick={() => toggleWishlist(product._id)}
          className={`flex items-center justify-center gap-2 rounded-xl border px-5 py-3 text-sm font-semibold transition-colors ${
            wishlisted
              ? "border-rose-200 bg-rose-50 text-rose-600"
              : "border-border-warm bg-white text-slate-700 hover:bg-surface-muted/60"
          }`}
        >
          <Heart className={`h-4 w-4 ${wishlisted ? "fill-rose-600" : ""}`} />
          {wishlisted ? "Saved" : "Wishlist"}
        </button>
      </div>

      <button
        type="button"
        onClick={() => router.back()}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted hover:text-brand"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to previous page
      </button>
    </div>
  );
}
