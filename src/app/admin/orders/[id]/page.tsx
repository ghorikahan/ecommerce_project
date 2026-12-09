import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth-helpers";
import { getOrderById } from "@/lib/services/order.service";
import { formatINR } from "@/lib/pricing";
import { StatusBadge } from "@/components/orders/StatusBadge";
import { OrderTimeline } from "@/components/orders/OrderTimeline";
import { OrderTransitionButtons } from "@/components/orders/OrderTransitionButtons";

export const dynamic = "force-dynamic";

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const admin = await requireAdmin(`/admin/orders/${id}`);
  if (!admin) return null;

  const order = await getOrderById(id, { userId: admin.id, isAdmin: true });
  if (!order) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/admin/orders"
            className="text-xs font-semibold text-blue-600 hover:underline"
          >
            ← Back to Orders
          </Link>
          <h1 className="mt-1 text-2xl font-extrabold text-slate-900">
            Order #{order.orderNumber}
          </h1>
          <p className="text-xs text-slate-500">
            Customer: {order.user.name} ({order.user.email})
          </p>
        </div>

        <StatusBadge status={order.status} />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
            <h2 className="text-base font-bold text-slate-900">Order Items</h2>
            <ul className="divide-y divide-slate-100">
              {order.items.map((item, idx) => (
                <li
                  key={`${item.product}-${idx}`}
                  className="flex items-center gap-4 py-3"
                >
                  <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-slate-100">
                    <Image
                      src={item.image || "/images/indiamart-logo.png"}
                      alt={item.name}
                      fill
                      className="object-cover"
                    />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-slate-900">
                      {item.name}
                    </p>
                    <p className="text-xs text-slate-500">
                      Variant: {item.variant} • Qty: {item.quantity} ×{" "}
                      {formatINR(item.price)}
                    </p>
                  </div>
                  <p className="text-sm font-bold text-slate-900">
                    {formatINR(item.price * item.quantity)}
                  </p>
                </li>
              ))}
            </ul>
            <div className="border-t border-slate-100 pt-3 text-sm space-y-1 max-w-xs ml-auto">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span>{formatINR(order.subtotal)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Shipping</span>
                <span>
                  {order.shippingFee === 0 ? "Free" : formatINR(order.shippingFee)}
                </span>
              </div>
              <div className="flex justify-between border-t border-slate-100 pt-2 font-extrabold text-slate-900">
                <span>Total (COD)</span>
                <span>{formatINR(order.total)}</span>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
            <h2 className="text-base font-bold text-slate-900">Status Timeline</h2>
            <OrderTimeline history={order.statusHistory} />
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
            <h2 className="text-base font-bold text-slate-900">
              Update Order Status
            </h2>
            <OrderTransitionButtons
              orderId={order._id}
              currentStatus={order.status}
              role="ADMIN"
              deliveredAt={order.deliveredAt}
            />
            {["CANCELLED", "REJECTED", "RETURNED", "RETURN_REJECTED"].includes(
              order.status
            ) && (
              <p className="text-xs text-slate-500">
                This order is in a terminal state. No further transitions are allowed.
              </p>
            )}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-2 text-sm text-slate-600">
            <h2 className="text-base font-bold text-slate-900">
              Shipping Details
            </h2>
            <p className="font-semibold text-slate-900">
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
      </div>
    </div>
  );
}
