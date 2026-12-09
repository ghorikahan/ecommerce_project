export const dynamic = "force-static";

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 rounded-3xl border border-border-warm bg-white p-8 shadow-sm">
      <h1 className="text-3xl font-extrabold text-ink">
        Terms, Shipping &amp; Return Policy
      </h1>
      <section className="space-y-2 text-sm text-ink-muted">
        <h2 className="text-base font-bold text-ink">1. Cash on Delivery</h2>
        <p>
          All orders are placed using Cash on Delivery (COD). Payment is collected at
          the time of delivery.
        </p>
      </section>
      <section className="space-y-2 text-sm text-ink-muted">
        <h2 className="text-base font-bold text-ink">2. Order Cancellation</h2>
        <p>
          Orders may be cancelled by the customer while in Pending or Confirmed
          status. Once shipped, cancellation is no longer available.
        </p>
      </section>
      <section className="space-y-2 text-sm text-ink-muted">
        <h2 className="text-base font-bold text-ink">3. 7-Day Returns</h2>
        <p>
          Delivered items are eligible for a return request within 7 days of delivery.
          Approved returns restore stock and record a refund ledger entry.
        </p>
      </section>
    </div>
  );
}
