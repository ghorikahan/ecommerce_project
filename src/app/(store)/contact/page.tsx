export const dynamic = "force-static";

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 rounded-3xl border border-border-warm bg-white p-8 shadow-sm">
      <h1 className="text-3xl font-extrabold text-ink">Contact Support</h1>
      <p className="text-sm text-ink-muted">
        Have questions about an order, delivery status, or return request? Reach our
        customer care team using the details below.
      </p>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-border-warm p-5">
          <h2 className="text-sm font-bold text-ink">Email Support</h2>
          <p className="mt-1 text-sm text-brand">support@indiamart.demo</p>
          <p className="mt-1 text-xs text-ink-muted">Replies within 24 hours</p>
        </div>
        <div className="rounded-2xl border border-border-warm p-5">
          <h2 className="text-sm font-bold text-ink">Store Helpline</h2>
          <p className="mt-1 text-sm font-semibold text-slate-800">+91 800-555-0199</p>
          <p className="mt-1 text-xs text-ink-muted">Mon–Sat, 9:00 AM – 7:00 PM IST</p>
        </div>
      </div>
    </div>
  );
}
