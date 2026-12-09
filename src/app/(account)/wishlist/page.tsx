"use client";

import Image from "next/image";
import Link from "next/link";
import { Heart, ShoppingCart, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { useWishlistStore } from "@/lib/stores/wishlist.store";
import { useCartActions, useWishlistActions } from "@/hooks/useStoreActions";
import { formatINR } from "@/lib/pricing";
import type { ProductDTO } from "@/types";

export default function WishlistPage() {
  const wishlistIds = useWishlistStore((s) => s.productIds);
  const hasHydrated = useWishlistStore((s) => s._hasHydrated);
  const { removeWishlistItem } = useWishlistActions();
  const { addItem } = useCartActions();

  const [products, setProducts] = useState<ProductDTO[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!hasHydrated) return;

    const loadProducts = async () => {
      setLoading(true);
      try {
        const res = await fetch("/api/wishlist");
        if (res.ok) {
          const data = (await res.json()) as { products?: ProductDTO[] };
          setProducts(data.products ?? []);
          return;
        }
      } finally {
        setLoading(false);
      }
    };

    void loadProducts();
  }, [hasHydrated, wishlistIds.length]);

  const visibleProducts = products.filter((p) => wishlistIds.includes(p._id));

  if (!hasHydrated || loading) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-44 animate-pulse rounded bg-slate-200" />
        <div className="h-48 animate-pulse rounded-2xl border border-border-warm bg-white" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-ink">My Wishlist</h1>
        <p className="text-sm text-ink-muted">
          Products you saved for later ({visibleProducts.length}).
        </p>
      </div>

      {visibleProducts.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <Heart className="mx-auto h-10 w-10 text-slate-300" />
          <h2 className="mt-3 text-lg font-bold text-ink">
            Your wishlist is empty
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            Tap the heart icon on any product to save it here.
          </p>
          <Link
            href="/products"
            className="mt-5 inline-block rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-hover"
          >
            Explore Products
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {visibleProducts.map((product) => (
            <div
              key={product._id}
              className="flex gap-4 rounded-2xl border border-border-warm bg-white p-4 shadow-sm"
            >
              <Link
                href={`/products/${product._id}`}
                className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-surface-muted"
              >
                <Image
                  src={product.images[0] || "/images/indiamart-logo.png"}
                  alt={product.name}
                  fill
                  className="object-cover"
                />
              </Link>
              <div className="flex flex-1 flex-col justify-between">
                <div>
                  <Link
                    href={`/products/${product._id}`}
                    className="text-sm font-bold text-ink hover:text-brand"
                  >
                    {product.name}
                  </Link>
                  <p className="mt-0.5 text-sm font-bold text-brand-hover">
                    {formatINR(product.price)}
                  </p>
                </div>

                <div className="mt-3 flex items-center gap-2">
                  <button
                    type="button"
                    disabled={product.stock <= 0}
                    onClick={() =>
                      addItem({
                        productId: product._id,
                        name: product.name,
                        price: product.price,
                        image: product.images[0] || "/images/indiamart-logo.png",
                        variant: product.variants[0] || "Standard",
                        stock: product.stock,
                        quantity: 1,
                      })
                    }
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-brand px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand-hover disabled:bg-slate-200 disabled:text-slate-400"
                  >
                    <ShoppingCart className="h-3.5 w-3.5" />
                    {product.stock > 0 ? "Add to Cart" : "Out of Stock"}
                  </button>

                  <button
                    type="button"
                    onClick={() => removeWishlistItem(product._id)}
                    aria-label={`Remove ${product.name} from wishlist`}
                    className="rounded-lg border border-border-warm p-1.5 text-ink-muted hover:bg-rose-50 hover:text-rose-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
