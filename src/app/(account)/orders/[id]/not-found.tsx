import Link from "next/link";

export default function OrderNotFound() {
  return (
    <div className="rounded-3xl border border-border-warm bg-white p-12 text-center shadow-sm">
      <h1 className="text-2xl font-bold text-ink">Order Not Found</h1>
      <p className="mt-2 text-sm text-ink-muted">
        We couldn&apos;t find this order in your account.
      </p>
      <Link
        href="/orders"
        className="mt-6 inline-block rounded-xl bg-brand px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-hover"
      >
        View My Orders
      </Link>
    </div>
  );
}
