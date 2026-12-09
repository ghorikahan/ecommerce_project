"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Banknote, ShieldCheck } from "lucide-react";
import {
  shippingAddressSchema,
  type ShippingAddressInput,
} from "@/lib/validations/checkout.schema";
import { placeOrderAction } from "@/actions/order.actions";
import { syncCartAction } from "@/actions/cart.actions";
import { useCartStore } from "@/lib/stores/cart.store";
import { calculateShippingFee, formatINR } from "@/lib/pricing";
import type { CartItemDTO } from "@/types";

interface CheckoutClientProps {
  initialItems: CartItemDTO[];
  defaultName: string;
}

export function CheckoutClient({
  initialItems,
  defaultName,
}: CheckoutClientProps) {
  const router = useRouter();
  const localItems = useCartStore((s) => s.items);
  const hasHydrated = useCartStore((s) => s._hasHydrated);
  const [syncedItems, setSyncedItems] = useState<CartItemDTO[] | null>(null);
  const [syncingGuestCart, setSyncingGuestCart] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const items = initialItems.length > 0 ? initialItems : (syncedItems ?? []);

  // If user just logged in from /cart, sync local Zustand items into DB before checkout
  useEffect(() => {
    if (!hasHydrated || initialItems.length > 0 || localItems.length === 0) {
      return;
    }

    let cancelled = false;
    const syncNow = async () => {
      setSyncingGuestCart(true);
      const res = await syncCartAction({
        items: localItems.map((i) => ({
          productId: i.productId,
          variant: i.variant,
          quantity: i.quantity,
        })),
      });
      if (!cancelled && res.success && res.data) {
        useCartStore.getState().setItems(res.data);
        setSyncedItems(res.data);
        router.refresh();
      }
      if (!cancelled) setSyncingGuestCart(false);
    };

    void syncNow();
    return () => {
      cancelled = true;
    };
  }, [hasHydrated, initialItems.length, localItems, router]);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ShippingAddressInput>({
    resolver: zodResolver(shippingAddressSchema),
    defaultValues: {
      fullName: defaultName,
      phone: "",
      addressLine: "",
      city: "",
      state: "",
      pincode: "",
    },
  });

  const onSubmit = async (data: ShippingAddressInput) => {
    setServerError(null);
    const result = await placeOrderAction(data);
    if (result && !result.success) {
      setServerError(result.message);
      if (result.fieldErrors) {
        for (const [field, messages] of Object.entries(result.fieldErrors)) {
          if (messages?.[0]) {
            setError(field as keyof ShippingAddressInput, {
              type: "server",
              message: messages[0],
            });
          }
        }
      }
    }
  };

  if (syncingGuestCart) {
    return (
      <div className="rounded-2xl border border-border-warm bg-white p-10 text-center">
        <p className="text-sm font-medium text-ink-muted">
          Syncing your cart items for checkout...
        </p>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="rounded-3xl border border-border-warm bg-white p-12 text-center shadow-sm">
        <h1 className="text-2xl font-bold text-ink">Your Cart is Empty</h1>
        <p className="mt-1 text-sm text-ink-muted">
          Add products to your cart before proceeding to checkout.
        </p>
        <Link
          href="/products"
          className="mt-6 inline-block rounded-xl bg-brand px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-hover"
        >
          Shop Products
        </Link>
      </div>
    );
  }

  const subtotal = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const shippingFee = calculateShippingFee(subtotal);
  const total = subtotal + shippingFee;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-ink">Checkout</h1>
        <p className="text-sm text-ink-muted">
          Enter your delivery address and place your Cash on Delivery order.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-5">
        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="space-y-5 rounded-2xl border border-border-warm bg-white p-6 shadow-sm lg:col-span-3"
        >
          <h2 className="text-lg font-bold text-ink">Shipping Address</h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="fullName"
                className="block text-xs font-semibold uppercase tracking-wide text-ink-muted"
              >
                Full Name
              </label>
              <input
                id="fullName"
                type="text"
                aria-describedby={errors.fullName ? "fullName-error" : undefined}
                {...register("fullName")}
                className="mt-1.5 w-full rounded-xl border border-border-warm px-3.5 py-2.5 text-sm focus:border-brand focus:outline-none"
              />
              {errors.fullName && (
                <p id="fullName-error" role="alert" className="mt-1 text-xs text-rose-600">
                  {errors.fullName.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="phone"
                className="block text-xs font-semibold uppercase tracking-wide text-ink-muted"
              >
                Phone Number (10 digits)
              </label>
              <input
                id="phone"
                type="tel"
                placeholder="9876543210"
                aria-describedby={errors.phone ? "phone-error" : undefined}
                {...register("phone")}
                className="mt-1.5 w-full rounded-xl border border-border-warm px-3.5 py-2.5 text-sm focus:border-brand focus:outline-none"
              />
              {errors.phone && (
                <p id="phone-error" role="alert" className="mt-1 text-xs text-rose-600">
                  {errors.phone.message}
                </p>
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor="addressLine"
              className="block text-xs font-semibold uppercase tracking-wide text-ink-muted"
            >
              Address Line
            </label>
            <input
              id="addressLine"
              type="text"
              placeholder="House/Flat No, Street, Landmark"
              aria-describedby={errors.addressLine ? "addressLine-error" : undefined}
              {...register("addressLine")}
              className="mt-1.5 w-full rounded-xl border border-border-warm px-3.5 py-2.5 text-sm focus:border-brand focus:outline-none"
            />
            {errors.addressLine && (
              <p
                id="addressLine-error"
                role="alert"
                className="mt-1 text-xs text-rose-600"
              >
                {errors.addressLine.message}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor="city"
                className="block text-xs font-semibold uppercase tracking-wide text-ink-muted"
              >
                City
              </label>
              <input
                id="city"
                type="text"
                aria-describedby={errors.city ? "city-error" : undefined}
                {...register("city")}
                className="mt-1.5 w-full rounded-xl border border-border-warm px-3.5 py-2.5 text-sm focus:border-brand focus:outline-none"
              />
              {errors.city && (
                <p id="city-error" role="alert" className="mt-1 text-xs text-rose-600">
                  {errors.city.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="state"
                className="block text-xs font-semibold uppercase tracking-wide text-ink-muted"
              >
                State
              </label>
              <input
                id="state"
                type="text"
                aria-describedby={errors.state ? "state-error" : undefined}
                {...register("state")}
                className="mt-1.5 w-full rounded-xl border border-border-warm px-3.5 py-2.5 text-sm focus:border-brand focus:outline-none"
              />
              {errors.state && (
                <p id="state-error" role="alert" className="mt-1 text-xs text-rose-600">
                  {errors.state.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="pincode"
                className="block text-xs font-semibold uppercase tracking-wide text-ink-muted"
              >
                Pincode
              </label>
              <input
                id="pincode"
                type="text"
                placeholder="560001"
                aria-describedby={errors.pincode ? "pincode-error" : undefined}
                {...register("pincode")}
                className="mt-1.5 w-full rounded-xl border border-border-warm px-3.5 py-2.5 text-sm focus:border-brand focus:outline-none"
              />
              {errors.pincode && (
                <p id="pincode-error" role="alert" className="mt-1 text-xs text-rose-600">
                  {errors.pincode.message}
                </p>
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-brand-ring bg-brand-soft/80 p-4">
            <div className="flex items-center gap-3">
              <Banknote className="h-5 w-5 text-brand-hover" />
              <div>
                <p className="text-sm font-bold text-ink">
                  Payment Method: Cash on Delivery (COD)
                </p>
                <p className="text-xs text-ink-muted">
                  Pay in cash or UPI when your order is delivered at your doorstep.
                </p>
              </div>
            </div>
          </div>

          {serverError && (
            <div
              role="alert"
              className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700"
            >
              {serverError}
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-xl bg-brand py-3.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-hover disabled:opacity-50"
          >
            {isSubmitting
              ? "Placing Order..."
              : `Place Order (${formatINR(total)})`}
          </button>
        </form>

        <aside className="h-fit rounded-2xl border border-border-warm bg-white p-6 shadow-sm space-y-4 lg:col-span-2">
          <h2 className="text-lg font-bold text-ink">Order Summary</h2>

          <ul className="divide-y divide-slate-100">
            {items.map((item) => (
              <li
                key={`${item.productId}-${item.variant}`}
                className="flex items-center gap-3 py-3"
              >
                <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-surface-muted">
                  <Image
                    src={item.image || "/images/indiamart-logo.png"}
                    alt={item.name}
                    fill
                    className="object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="truncate text-sm font-semibold text-ink">
                    {item.name}
                  </p>
                  <p className="text-xs text-ink-muted">
                    {item.variant} × {item.quantity}
                  </p>
                </div>
                <p className="text-sm font-bold text-ink">
                  {formatINR(item.price * item.quantity)}
                </p>
              </li>
            ))}
          </ul>

          <div className="space-y-2 border-t border-border-warm/60 pt-3 text-sm">
            <div className="flex justify-between text-ink-muted">
              <span>Subtotal</span>
              <span>{formatINR(subtotal)}</span>
            </div>
            <div className="flex justify-between text-ink-muted">
              <span>Shipping</span>
              <span>{shippingFee === 0 ? "Free" : formatINR(shippingFee)}</span>
            </div>
            <div className="flex justify-between border-t border-border-warm/60 pt-2 text-base font-extrabold text-ink">
              <span>Total Payable (COD)</span>
              <span>{formatINR(total)}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs text-ink-muted">
            <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" />
            <span>Final totals &amp; stock are verified securely on the server.</span>
          </div>
        </aside>
      </div>
    </div>
  );
}
