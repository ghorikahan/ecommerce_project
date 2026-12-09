import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { requireUser } from "@/lib/auth-helpers";
import { getOrderById } from "@/lib/services/order.service";
import { formatINR } from "@/lib/pricing";
import { StatusBadge } from "@/components/orders/StatusBadge";
import { ClearCartOnSuccess } from "@/components/account/ClearCartOnSuccess";

export const dynamic = "force-dynamic";

export default async function OrderSuccessPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await requireUser(`/orders/${id}/success`);
  const order = await getOrderById(id, { userId: user.id, isAdmin: false });

  if (!order) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-2xl rounded-3xl border border-border-warm bg-white p-8 shadow-sm space-y-6">
      <ClearCartOnSuccess />

      <div className="text-center space-y-3">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
          <CheckCircle2 className="h-8 w-8" />
        </div>
        <h1 className="text-2xl font-extrabold text-ink">
          Order Placed Successfully!
        </h1>
        <p className="text-sm text-ink-muted">
          Order <span className="font-bold text-ink">#{order.orderNumber}</span>{" "}
          has been received via Cash on Delivery.
        </p>
        <div className="flex justify-center">
          <StatusBadge status={order.status} />
        </div>
      </div>

      <div className="rounded-2xl border border-border-warm bg-surface-muted/60 p-5 space-y-3">
        <h2 className="text-sm font-bold text-ink">Order Summary</h2>
        <ul className="divide-y divide-slate-200 text-sm">
          {order.items.map((item, idx) => (
            <li key={`${item.product}-${idx}`} className="flex justify-between py-2">
              <span className="text-slate-700">
                {item.name} ({item.variant}) × {item.quantity}
              </span>
              <span className="font-semibold text-ink">
                {formatINR(item.price * item.quantity)}
              </span>
            </li>
          ))}
        </ul>
        <div className="flex justify-between border-t border-border-warm pt-3 text-base font-extrabold text-ink">
          <span>Total Payable on Delivery</span>
          <span>{formatINR(order.total)}</span>
        </div>
      </div>

      <div className="rounded-2xl border border-border-warm p-4 text-sm text-ink-muted">
        <p className="font-semibold text-ink">Delivering To:</p>
        <p className="mt-1">
          {order.shippingAddress.fullName}, {order.shippingAddress.addressLine},{" "}
          {order.shippingAddress.city}, {order.shippingAddress.state} -{" "}
          {order.shippingAddress.pincode}
        </p>
        <p>Phone: {order.shippingAddress.phone}</p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <Link
          href={`/orders/${order._id}`}
          className="flex-1 rounded-xl bg-brand py-3 text-center text-sm font-semibold text-white hover:bg-brand-hover"
        >
          View Order
        </Link>
        <Link
          href="/products"
          className="flex-1 rounded-xl border border-border-warm bg-white py-3 text-center text-sm font-semibold text-slate-700 hover:bg-surface-muted/60"
        >
          Continue Shopping
        </Link>
      </div>
    </div>
  );
}
