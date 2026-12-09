export const dynamic = "force-static";

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 rounded-3xl border border-border-warm bg-white p-8 shadow-sm">
      <h1 className="text-3xl font-extrabold text-ink">About IndiaMart</h1>
      <p className="text-sm leading-relaxed text-ink-muted">
        IndiaMart Store is a modern full-stack e-commerce platform built with Next.js
        App Router, MongoDB, Auth.js, and Zustand. Our mission is to deliver reliable
        electronics, apparel, footwear, and home essentials with transparent Cash on
        Delivery checkout and real-time order status tracking.
      </p>
      <div className="grid grid-cols-1 gap-4 pt-2 sm:grid-cols-2">
        <div className="rounded-2xl bg-surface-muted/60 p-5">
          <h2 className="text-sm font-bold text-ink">Curated Quality</h2>
          <p className="mt-1 text-xs text-ink-muted">
            Every product listing includes verified buyer reviews, live inventory
            counts, and detailed specifications.
          </p>
        </div>
        <div className="rounded-2xl bg-surface-muted/60 p-5">
          <h2 className="text-sm font-bold text-ink">Transparent Fulfillment</h2>
          <p className="mt-1 text-xs text-ink-muted">
            Track every milestone from Pending to Confirmed, Shipped, Delivered, or
            7-day Returns directly from your account.
          </p>
        </div>
      </div>
    </div>
  );
}
