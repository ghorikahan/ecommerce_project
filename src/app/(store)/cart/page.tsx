"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useCartStore } from "@/lib/stores/cart.store";
import { useCartActions } from "@/hooks/useStoreActions";
import {
  calculateShippingFee,
  FREE_SHIPPING_THRESHOLD,
  formatINR,
} from "@/lib/pricing";

export default function CartPage() {
  const router = useRouter();
  const { status } = useSession();
  const items = useCartStore((s) => s.items);
  const hasHydrated = useCartStore((s) => s._hasHydrated);
  const { increaseQuantity, decreaseQuantity, removeItem, clearCart } =
    useCartActions();

  if (!hasHydrated) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-44 animate-pulse rounded bg-slate-200" />
        <div className="h-64 animate-pulse rounded-2xl bg-white border border-border-warm" />
      </div>
    );
  }

  const subtotal = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const shippingFee = calculateShippingFee(subtotal);
  const total = subtotal + shippingFee;

  const handleCheckout = () => {
    if (status === "authenticated") {
      router.push("/checkout");
    } else {
      router.push("/login?callbackUrl=%2Fcheckout");
    }
  };

  if (items.length === 0) {
    return (
      <div className="rounded-3xl border border-border-warm bg-white p-12 text-center shadow-sm">
        <ShoppingBag className="mx-auto h-12 w-12 text-slate-300" />
        <h1 className="mt-4 text-2xl font-bold text-ink">
          Your cart is empty
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Add products to your cart — your items stay saved across refreshes.
        </p>
        <Link
          href="/products"
          className="mt-6 inline-block rounded-xl bg-brand px-6 py-3 text-sm font-semibold text-white hover:bg-brand-hover"
        >
          Browse Products
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-ink">Shopping Cart</h1>
          <p className="text-sm text-ink-muted">
            {items.reduce((sum, i) => sum + i.quantity, 0)} item(s) in your cart
          </p>
        </div>

        <button
          type="button"
          onClick={clearCart}
          className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100"
        >
          <Trash2 className="h-4 w-4" />
          Clear Cart
        </button>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          {items.map((item) => (
            <div
              key={`${item.productId}-${item.variant}`}
              className="flex flex-col gap-4 rounded-2xl border border-border-warm bg-white p-4 shadow-sm sm:flex-row sm:items-center"
            >
              <Link
                href={`/products/${item.productId}`}
                className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-surface-muted"
              >
                <Image
                  src={item.image || "/images/indiamart-logo.png"}
                  alt={item.name}
                  fill
                  className="object-cover"
                />
              </Link>

              <div className="flex-1 space-y-1">
                <Link
                  href={`/products/${item.productId}`}
                  className="text-base font-semibold text-ink hover:text-brand"
                >
                  {item.name}
                </Link>
                <p className="text-xs text-ink-muted">Variant: {item.variant}</p>
                <p className="text-sm font-bold text-ink">
                  {formatINR(item.price)}
                </p>
              </div>

              <div className="flex items-center justify-between gap-4 sm:justify-end">
                <div className="inline-flex items-center rounded-lg border border-border-warm">
                  <button
                    type="button"
                    onClick={() => decreaseQuantity(item.productId, item.variant)}
                    disabled={item.quantity <= 1}
                    aria-label={`Decrease quantity of ${item.name}`}
                    className="p-2 text-ink-muted hover:bg-surface-muted/60 disabled:opacity-40"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="min-w-8 text-center text-sm font-semibold">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => increaseQuantity(item.productId, item.variant)}
                    disabled={item.quantity >= item.stock}
                    aria-label={`Increase quantity of ${item.name}`}
                    className="p-2 text-ink-muted hover:bg-surface-muted/60 disabled:opacity-40"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="text-right min-w-20">
                  <p className="text-sm font-bold text-ink">
                    {formatINR(item.price * item.quantity)}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => removeItem(item.productId, item.variant)}
                  aria-label={`Remove ${item.name}`}
                  className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <aside className="h-fit rounded-2xl border border-border-warm bg-white p-6 shadow-sm space-y-4">
          <h2 className="text-lg font-bold text-ink">Order Summary</h2>

          <div className="space-y-2.5 border-b border-border-warm/60 pb-4 text-sm">
            <div className="flex justify-between text-ink-muted">
              <span>Subtotal</span>
              <span className="font-medium text-ink">
                {formatINR(subtotal)}
              </span>
            </div>
            <div className="flex justify-between text-ink-muted">
              <span>Shipping Fee</span>
              <span className="font-medium text-ink">
                {shippingFee === 0 ? "Free" : formatINR(shippingFee)}
              </span>
            </div>
            {shippingFee > 0 && (
              <p className="text-xs text-brand">
                Add {formatINR(FREE_SHIPPING_THRESHOLD - subtotal)} more for free
                shipping!
              </p>
            )}
          </div>

          <div className="flex justify-between text-base font-bold text-ink">
            <span>Total</span>
            <span>{formatINR(total)}</span>
          </div>

          <button
            type="button"
            onClick={handleCheckout}
            className="w-full rounded-xl bg-brand px-5 py-3 text-sm font-semibold text-white hover:bg-brand-hover"
          >
            Proceed to Checkout
          </button>

          {status !== "authenticated" && (
            <p className="text-center text-xs text-ink-muted">
              You will be asked to sign in; your cart items will sync automatically.
            </p>
          )}
        </aside>
      </div>
    </div>
  );
}
