import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { requireAdmin } from "@/lib/auth-helpers";
import { AdminSidebar } from "@/components/admin/AdminSidebar";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const admin = await requireAdmin("/admin");

  if (!admin) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0B1120] p-6">
        <div className="max-w-md rounded-3xl border border-slate-800 bg-slate-900 p-8 text-center text-white shadow-xl space-y-4">
          <ShieldAlert className="mx-auto h-12 w-12 text-rose-500" />
          <h1 className="text-2xl font-extrabold">Access Denied</h1>
          <p className="text-sm text-slate-300">
            This area is restricted to store administrators. Your account does not
            have admin permissions.
          </p>
          <Link
            href="/"
            className="inline-block rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-blue-500"
          >
            Return to Storefront
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-100 md:flex-row">
      <AdminSidebar
        adminName={admin.name ?? "Administrator"}
        adminEmail={admin.email ?? ""}
      />
      <div className="flex flex-1 flex-col min-w-0">
        <header className="border-b border-slate-200 bg-white px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
                Admin Control Center
              </p>
              <p className="text-sm font-medium text-slate-600">
                Manage inventory, orders, revenue ledger, and customer reviews
              </p>
            </div>
            <Link
              href="/admin/products/new"
              className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
            >
              + Add Product
            </Link>
          </div>
        </header>
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
