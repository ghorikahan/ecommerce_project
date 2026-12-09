import Link from "next/link";
import { requireUser } from "@/lib/auth-helpers";
import { listOrders } from "@/lib/services/order.service";

export const dynamic = "force-dynamic";

export default async function AccountProfilePage() {
  const user = await requireUser("/account");
  const { total } = await listOrders({ userId: user.id, limit: 1 });

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-border-warm bg-white p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-ink">My Account</h1>
            <p className="text-sm text-ink-muted">
              Manage your profile, orders, and saved wishlist.
            </p>
          </div>
          {user.role === "ADMIN" && (
            <Link
              href="/admin"
              className="rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-hover"
            >
              Open Admin Panel
            </Link>
          )}
        </div>

        <dl className="grid grid-cols-1 gap-4 border-t border-border-warm/60 pt-4 sm:grid-cols-3">
          <div>
            <dt className="text-xs font-semibold uppercase text-slate-400">Name</dt>
            <dd className="mt-1 text-sm font-semibold text-ink">
              {user.name || "Customer"}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase text-slate-400">Email</dt>
            <dd className="mt-1 text-sm font-semibold text-ink">
              {user.email}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase text-slate-400">Role</dt>
            <dd className="mt-1 text-sm font-semibold text-brand-hover">{user.role}</dd>
          </div>
        </dl>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Link
          href="/orders"
          className="rounded-2xl border border-border-warm bg-white p-6 shadow-sm hover:border-brand-ring"
        >
          <p className="text-xs font-semibold uppercase text-slate-400">Orders</p>
          <p className="mt-2 text-3xl font-extrabold text-ink">{total}</p>
          <p className="mt-1 text-sm text-brand font-medium">
            View &amp; track orders →
          </p>
        </Link>

        <Link
          href="/wishlist"
          className="rounded-2xl border border-border-warm bg-white p-6 shadow-sm hover:border-brand-ring"
        >
          <p className="text-xs font-semibold uppercase text-slate-400">Wishlist</p>
          <p className="mt-2 text-lg font-bold text-ink">Saved Items</p>
          <p className="mt-1 text-sm text-brand font-medium">
            Browse saved products →
          </p>
        </Link>
      </div>
    </div>
  );
}
