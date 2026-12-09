"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

export function PriceRangeFilter() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [minPrice, setMinPrice] = useState(searchParams.get("minPrice") ?? "");
  const [maxPrice, setMaxPrice] = useState(searchParams.get("maxPrice") ?? "");

  const applyPrice = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams(searchParams.toString());
    if (minPrice.trim()) params.set("minPrice", minPrice.trim());
    else params.delete("minPrice");
    if (maxPrice.trim()) params.set("maxPrice", maxPrice.trim());
    else params.delete("maxPrice");
    params.delete("page");
    router.push(`/products?${params.toString()}`);
  };

  const resetPrice = () => {
    setMinPrice("");
    setMaxPrice("");
    const params = new URLSearchParams(searchParams.toString());
    params.delete("minPrice");
    params.delete("maxPrice");
    params.delete("page");
    router.push(`/products?${params.toString()}`);
  };

  return (
    <form onSubmit={applyPrice} className="space-y-2.5">
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label htmlFor="minPrice" className="text-xs text-ink-muted">
            Min (₹)
          </label>
          <input
            id="minPrice"
            type="number"
            min={0}
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            placeholder="0"
            className="mt-1 w-full rounded-lg border border-border-warm px-2.5 py-1.5 text-sm"
          />
        </div>
        <div>
          <label htmlFor="maxPrice" className="text-xs text-ink-muted">
            Max (₹)
          </label>
          <input
            id="maxPrice"
            type="number"
            min={0}
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            placeholder="50000"
            className="mt-1 w-full rounded-lg border border-border-warm px-2.5 py-1.5 text-sm"
          />
        </div>
      </div>
      <div className="flex gap-2">
        <button
          type="submit"
          className="flex-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
        >
          Apply
        </button>
        {(minPrice || maxPrice) && (
          <button
            type="button"
            onClick={resetPrice}
            className="rounded-lg border border-border-warm px-3 py-1.5 text-xs font-medium text-ink-muted hover:bg-surface-muted/60"
          >
            Clear
          </button>
        )}
      </div>
    </form>
  );
}
