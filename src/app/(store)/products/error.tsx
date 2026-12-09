"use client";

export default function ProductsError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="rounded-2xl border border-rose-200 bg-rose-50 p-8 text-center">
      <h2 className="text-lg font-bold text-rose-900">
        Unable to load products
      </h2>
      <p className="mt-1 text-sm text-rose-700">
        {error.message || "Something went wrong while fetching products."}
      </p>
      <button
        type="button"
        onClick={reset}
        className="mt-4 rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-rose-700"
      >
        Try Again
      </button>
    </div>
  );
}
