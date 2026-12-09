export default function ProductDetailLoading() {
  return (
    <div className="space-y-8">
      <div className="h-4 w-64 animate-pulse rounded bg-slate-200" />
      <div className="grid grid-cols-1 gap-8 rounded-3xl border border-border-warm bg-white p-6 md:grid-cols-2">
        <div className="aspect-square animate-pulse rounded-2xl bg-slate-200" />
        <div className="space-y-4">
          <div className="h-6 w-32 animate-pulse rounded bg-slate-200" />
          <div className="h-9 w-3/4 animate-pulse rounded bg-slate-200" />
          <div className="h-8 w-28 animate-pulse rounded bg-slate-200" />
          <div className="h-24 w-full animate-pulse rounded bg-slate-200" />
          <div className="h-12 w-full animate-pulse rounded-xl bg-slate-200" />
        </div>
      </div>
    </div>
  );
}
