import Link from "next/link";

export default function ProductNotFound() {
  return (
    <div className="rounded-3xl border border-border-warm bg-white p-12 text-center shadow-sm">
      <h1 className="text-2xl font-bold text-ink">Product Not Found</h1>
      <p className="mt-2 text-sm text-ink-muted">
        The product you are looking for may have been removed or is currently unavailable.
      </p>
      <Link
        href="/products"
        className="mt-6 inline-block rounded-xl bg-brand px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-hover"
      >
        Browse All Products
      </Link>
    </div>
  );
}
