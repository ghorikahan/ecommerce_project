import Link from "next/link";
import { getCurrentUser, requireAdmin } from "@/lib/auth-helpers";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { AccessDeniedCard } from "@/components/admin/AccessDeniedCard";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const admin = await requireAdmin("/admin");

  if (!admin) {
    const current = await getCurrentUser();
    return (
      <AccessDeniedCard
        email={current?.email}
        role={current?.role ?? "USER"}
      />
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
