import Link from "next/link";

export default function AdminOrderNotFound() {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-sm">
      <h1 className="text-xl font-bold text-slate-900">Order Not Found</h1>
      <p className="mt-1 text-sm text-slate-500">
        No order matches that ID.
      </p>
      <Link
        href="/admin/orders"
        className="mt-4 inline-block rounded-xl bg-blue-600 px-5 py-2 text-sm font-semibold text-white"
      >
        Back to Orders
      </Link>
    </div>
  );
}
