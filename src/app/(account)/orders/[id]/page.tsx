import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth-helpers";
import { getOrderById } from "@/lib/services/order.service";
import { formatINR } from "@/lib/pricing";
import { StatusBadge } from "@/components/orders/StatusBadge";
import { OrderTimeline } from "@/components/orders/OrderTimeline";
import { OrderTransitionButtons } from "@/components/orders/OrderTransitionButtons";

export const dynamic = "force-dynamic";

export default async function OrderDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await requireUser(`/orders/${id}`);

  const order = await getOrderById(id, {
    userId: user.id,
    isAdmin: false,
  });

  if (!order) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/orders"
            className="text-xs font-semibold text-brand hover:underline"
          >
            ← Back to My Orders
          </Link>
          <h1 className="mt-1 text-2xl font-extrabold text-ink">
            Order #{order.orderNumber}
          </h1>
          <p className="text-xs text-ink-muted">
            Placed on{" "}
            {new Date(order.createdAt).toLocaleString("en-IN", {
              day: "numeric",
              month: "short",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })}
          </p>
        </div>

        <StatusBadge status={order.status} />
      </div>

      <div className="rounded-2xl border border-border-warm bg-white p-6 shadow-sm space-y-4">
        <h2 className="text-base font-bold text-ink">Items</h2>
        <ul className="divide-y divide-slate-100">
          {order.items.map((item, idx) => (
            <li key={`${item.product}-${idx}`} className="flex items-center gap-4 py-3">
              <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-surface-muted">
                <Image
                  src={item.image || "/images/indiamart-logo.png"}
                  alt={item.name}
                  fill
                  className="object-cover"
                />
              </div>
              <div className="flex-1">
                <Link
                  href={`/products/${item.product}`}
                  className="text-sm font-semibold text-ink hover:text-brand"
                >
                  {item.name}
                </Link>
                <p className="text-xs text-ink-muted">
                  Variant: {item.variant} • Qty: {item.quantity} × {formatINR(item.price)}
                </p>
              </div>
              <p className="text-sm font-bold text-ink">
                {formatINR(item.price * item.quantity)}
              </p>
            </li>
          ))}
        </ul>

        <div className="border-t border-border-warm/60 pt-4 text-sm space-y-1.5 max-w-xs ml-auto">
          <div className="flex justify-between text-ink-muted">
            <span>Subtotal</span>
            <span>{formatINR(order.subtotal)}</span>
          </div>
          <div className="flex justify-between text-ink-muted">
            <span>Shipping</span>
            <span>
              {order.shippingFee === 0 ? "Free" : formatINR(order.shippingFee)}
            </span>
          </div>
          <div className="flex justify-between border-t border-border-warm/60 pt-2 font-extrabold text-ink">
            <span>Total ({order.paymentMethod})</span>
            <span>{formatINR(order.total)}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-border-warm bg-white p-6 shadow-sm space-y-3">
          <h2 className="text-base font-bold text-ink">Shipping Address</h2>
          <div className="text-sm text-ink-muted space-y-1">
            <p className="font-semibold text-ink">
              {order.shippingAddress.fullName}
            </p>
            <p>{order.shippingAddress.addressLine}</p>
            <p>
              {order.shippingAddress.city}, {order.shippingAddress.state} -{" "}
              {order.shippingAddress.pincode}
            </p>
            <p>Phone: {order.shippingAddress.phone}</p>
          </div>
        </div>

        <div className="rounded-2xl border border-border-warm bg-white p-6 shadow-sm space-y-4">
          <h2 className="text-base font-bold text-ink">Order Actions</h2>
          <OrderTransitionButtons
            orderId={order._id}
            currentStatus={order.status}
            role="USER"
            deliveredAt={order.deliveredAt}
          />
          {order.status === "SHIPPED" && (
            <p className="text-xs text-ink-muted">
              Order has already shipped and can no longer be cancelled.
            </p>
          )}
          {order.status === "DELIVERED" && (
            <p className="text-xs text-ink-muted">
              You can request a return within 7 days of delivery, or leave a verified
              review on the product page.
            </p>
          )}
        </div>
      </div>

      <div className="rounded-2xl border border-border-warm bg-white p-6 shadow-sm space-y-4">
        <h2 className="text-base font-bold text-ink">Status Timeline</h2>
        <OrderTimeline history={order.statusHistory} />
      </div>
    </div>
  );
}
