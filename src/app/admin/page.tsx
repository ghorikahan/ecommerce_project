import Link from "next/link";
import { Suspense } from "react";
import {
  AlertTriangle,
  IndianRupee,
  Package,
  ShoppingBag,
  Users,
} from "lucide-react";
import { getAdminDashboardStats } from "@/lib/services/stats.service";
import { formatINR } from "@/lib/pricing";
import { StatusBadge } from "@/components/orders/StatusBadge";

export const dynamic = "force-dynamic";

async function DashboardStatsSection() {
  const stats = await getAdminDashboardStats();
  const maxDayAmount = Math.max(
    1,
    ...stats.revenue.last7Days.map((d) => Math.abs(d.amount))
  );

  return (
    <div className="space-y-6">
      {/* Revenue Cards */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
            Revenue Ledger (COD Delivered âˆ’ Returned)
          </h2>
          <span className="text-xs font-semibold text-slate-600">
            Lifetime Net: {formatINR(stats.revenue.total)}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: "Today's Revenue", value: stats.revenue.today },
            { label: "Yesterday's Revenue", value: stats.revenue.yesterday },
            { label: "This Week (Mon–Now)", value: stats.revenue.thisWeek },
            { label: "Last Week (Mon–Sun)", value: stats.revenue.lastWeek },
          ].map((card) => (
            <div
              key={card.label}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-slate-500">{card.label}</p>
                <IndianRupee className="h-4 w-4 text-emerald-600" />
              </div>
              <p className="mt-2 text-2xl font-extrabold text-slate-900">
                {formatINR(card.value)}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Order Statistics Cards */}
      <section className="space-y-3">
        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
          Order Overview
        </h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {[
            { label: "Total Orders", value: stats.orders.total, href: "/admin/orders?status=ALL", color: "text-slate-900" },
            { label: "Pending", value: stats.orders.pending, href: "/admin/orders?status=PENDING", color: "text-amber-600" },
            { label: "In Progress", value: stats.orders.inProgress, href: "/admin/orders?status=CONFIRMED", color: "text-blue-600" },
            { label: "Delivered", value: stats.orders.delivered, href: "/admin/orders?status=DELIVERED", color: "text-emerald-600" },
            { label: "Cancelled / Rejected", value: stats.orders.cancelledOrRejected, href: "/admin/orders?status=CANCELLED", color: "text-rose-600" },
            { label: "Return Requests", value: stats.orders.returnRequested, href: "/admin/orders?status=RETURN_REQUESTED", color: "text-orange-600" },
          ].map((card) => (
            <Link
              key={card.label}
              href={card.href}
              className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm hover:border-blue-300"
            >
              <p className="text-xs font-medium text-slate-500">{card.label}</p>
              <p className={`mt-2 text-2xl font-extrabold ${card.color}`}>
                {card.value}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* Store Summary + 7-Day Revenue Chart */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-2">
          <h3 className="text-sm font-bold text-slate-900">
            Last 7 Days Net Revenue
          </h3>
          <div className="mt-5 grid grid-cols-7 items-end gap-3 h-40">
            {stats.revenue.last7Days.map((day) => {
              const heightPct = Math.max(
                6,
                Math.round((Math.abs(day.amount) / maxDayAmount) * 100)
              );
              const isNegative = day.amount < 0;
              return (
                <div key={day.date} className="flex flex-col items-center gap-1.5 h-full justify-end">
                  <span className="text-[10px] font-semibold text-slate-500">
                    {formatINR(day.amount)}
                  </span>
                  <div
                    style={{ height: `${heightPct}%` }}
                    className={`w-full max-w-10 rounded-t-lg ${
                      isNegative
                        ? "bg-rose-400"
                        : day.amount > 0
                          ? "bg-blue-600"
                          : "bg-slate-200"
                    }`}
                  />
                  <span className="text-[11px] font-medium text-slate-600">
                    {day.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <Package className="h-5 w-5 text-blue-600" />
              <p className="mt-2 text-2xl font-extrabold text-slate-900">
                {stats.inventory.totalProducts}
              </p>
              <p className="text-xs text-slate-500">Active Products</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <Users className="h-5 w-5 text-blue-600" />
              <p className="mt-2 text-2xl font-extrabold text-slate-900">
                {stats.inventory.totalCustomers}
              </p>
              <p className="text-xs text-slate-500">Customers</p>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <AlertTriangle className="h-4 w-4 text-amber-500" />
              Low Stock Alerts (≤ 5)
            </div>
            {stats.inventory.lowStockProducts.length === 0 ? (
              <p className="mt-2 text-xs text-slate-500">
                All active products have healthy stock.
              </p>
            ) : (
              <ul className="mt-3 space-y-2">
                {stats.inventory.lowStockProducts.map((p) => (
                  <li
                    key={p._id}
                    className="flex items-center justify-between text-xs"
                  >
                    <Link
                      href={`/admin/products/${p._id}/edit`}
                      className="truncate font-medium text-slate-700 hover:text-blue-600 pr-2"
                    >
                      {p.name}
                    </Link>
                    <span className="shrink-0 rounded-full bg-amber-100 px-2 py-0.5 font-bold text-amber-800">
                      {p.stock} left
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>

      {/* Recent Orders */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-4 w-4 text-blue-600" />
            <h2 className="text-base font-bold text-slate-900">Recent Orders</h2>
          </div>
          <Link
            href="/admin/orders"
            className="text-xs font-semibold text-blue-600 hover:underline"
          >
            Manage all orders →
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                <th className="py-2.5 pr-4">Order #</th>
                <th className="py-2.5 pr-4">Customer</th>
                <th className="py-2.5 pr-4">Date</th>
                <th className="py-2.5 pr-4">Total</th>
                <th className="py-2.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {stats.recentOrders.map((order) => (
                <tr key={order._id} className="hover:bg-slate-50">
                  <td className="py-3 pr-4 font-semibold text-blue-600">
                    <Link href={`/admin/orders/${order._id}`}>
                      {order.orderNumber}
                    </Link>
                  </td>
                  <td className="py-3 pr-4 text-slate-700">{order.user.name}</td>
                  <td className="py-3 pr-4 text-xs text-slate-500">
                    {new Date(order.createdAt).toLocaleDateString("en-IN")}
                  </td>
                  <td className="py-3 pr-4 font-semibold text-slate-900">
                    {formatINR(order.total)}
                  </td>
                  <td className="py-3">
                    <StatusBadge status={order.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export default function AdminDashboardPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Dashboard</h1>
        <p className="text-sm text-slate-500">
          Real-time store orders, revenue ledger, and inventory alerts.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="h-28 animate-pulse rounded-2xl border border-slate-200 bg-white"
              />
            ))}
          </div>
        }
      >
        <DashboardStatsSection />
      </Suspense>
    </div>
  );
}
