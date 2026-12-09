"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Search, X } from "lucide-react";
import { useState } from "react";

export function ProductSearchControls() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [query, setQuery] = useState(searchParams.get("search") ?? "");
  const currentSort = searchParams.get("sort") ?? "newest";

  const updateParams = (updates: Record<string, string | null>) => {
    const params = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(updates)) {
      if (value) params.set(key, value);
      else params.delete(key);
    }
    params.delete("page");
    router.push(`/products?${params.toString()}`);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateParams({ search: query.trim() || null });
  };

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-border-warm bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
      <form onSubmit={handleSubmit} className="relative flex flex-1 gap-2">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by product name, brand, category..."
            aria-label="Search products"
            className="w-full rounded-lg border border-border-warm bg-surface-muted/60 py-2 pl-9 pr-8 text-sm focus:border-brand focus:bg-white focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                updateParams({ search: null });
              }}
              aria-label="Clear search"
              className="absolute right-2.5 top-2.5 text-slate-400 hover:text-ink-muted"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <button
          type="submit"
          className="rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-hover"
        >
          Search
        </button>
      </form>

      <div className="flex items-center gap-2">
        <label htmlFor="sort-select" className="text-xs font-medium text-ink-muted">
          Sort by:
        </label>
        <select
          id="sort-select"
          value={currentSort}
          onChange={(e) => updateParams({ sort: e.target.value })}
          className="rounded-lg border border-border-warm bg-white px-3 py-2 text-sm font-medium text-slate-700 focus:border-brand focus:outline-none"
        >
          <option value="newest">Newest Arrivals</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
          <option value="rating">Top Rated</option>
        </select>
      </div>
    </div>
  );
}
