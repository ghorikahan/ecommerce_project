import Link from "next/link";
import { requireUser } from "@/lib/auth-helpers";
import { listOrders } from "@/lib/services/order.service";
import { formatINR } from "@/lib/pricing";
import { StatusBadge } from "@/components/orders/StatusBadge";

export const dynamic = "force-dynamic";

const ORDER_TABS = [
  { label: "All", value: "ALL" },
  { label: "Active", value: "ACTIVE" },
  { label: "Delivered", value: "DELIVERED" },
  { label: "Cancelled", value: "CANCELLED_GROUP" },
  { label: "Returns", value: "RETURNS_GROUP" },
];

export default async function MyOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; page?: string }>;
}) {
  const user = await requireUser("/orders");
  const params = await searchParams;
  const activeStatus = params.status ?? "ALL";
  const page = Math.max(1, Number(params.page) || 1);

  const result = await listOrders({
    userId: user.id,
    isAdmin: false,
    statusFilter: activeStatus,
    page,
    limit: 10,
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-ink">My Orders</h1>
        <p className="text-sm text-ink-muted">
          Track deliveries, cancel pending orders, or request a return.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {ORDER_TABS.map((tab) => (
          <Link
            key={tab.value}
            href={`/orders?status=${tab.value}`}
            className={`rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
              activeStatus === tab.value
                ? "bg-brand text-white"
                : "border border-border-warm bg-white text-slate-700 hover:bg-surface-muted/60"
            }`}
          >
            {tab.label}
          </Link>
        ))}
      </div>

      {result.orders.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <h2 className="text-lg font-bold text-ink">No orders found</h2>
          <p className="mt-1 text-sm text-ink-muted">
            You don&apos;t have any orders matching this filter yet.
          </p>
          <Link
            href="/products"
            className="mt-4 inline-block rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-hover"
          >
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {result.orders.map((order) => (
            <Link
              key={order._id}
              href={`/orders/${order._id}`}
              className="block rounded-2xl border border-border-warm bg-white p-5 shadow-sm transition-colors hover:border-brand-ring"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-bold text-ink">
                    Order #{order.orderNumber}
                  </p>
                  <p className="text-xs text-ink-muted">
                    Placed on{" "}
                    {new Date(order.createdAt).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}{" "}
                    • {order.items.reduce((s, i) => s + i.quantity, 0)} item(s)
                  </p>
                </div>

                <div className="flex items-center gap-4">
                  <StatusBadge status={order.status} />
                  <span className="text-base font-extrabold text-ink">
                    {formatINR(order.total)}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
