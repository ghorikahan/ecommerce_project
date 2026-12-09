import Link from "next/link";
import { Suspense } from "react";
import { getProductFilterOptions } from "@/lib/services/product.service";
import { FilterPanelWrapper } from "@/components/store/FilterPanelWrapper";
import { PriceRangeFilter } from "@/components/store/PriceRangeFilter";

export async function ProductsSidebar() {
  const { categories, brands } = await getProductFilterOptions();

  return (
    <FilterPanelWrapper title="Browse & Filter">
      <div className="space-y-6 text-sm">
        <div>
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
              Categories
            </h3>
            <Link
              href="/products"
              className="text-xs font-medium text-brand hover:underline"
            >
              Reset all
            </Link>
          </div>
          <ul className="mt-2.5 space-y-2">
            {categories.map((cat) => (
              <li key={cat.category}>
                <Link
                  href={`/products?category=${encodeURIComponent(cat.category)}`}
                  className="flex items-center justify-between rounded-lg px-2 py-1 font-medium text-slate-800 hover:bg-brand-soft hover:text-brand-hover"
                >
                  <span>{cat.category}</span>
                  <span className="text-xs text-slate-400">{cat.count}</span>
                </Link>
                {cat.subCategories.length > 0 && (
                  <ul className="ml-3 mt-1 space-y-1 border-l border-border-warm pl-2.5">
                    {cat.subCategories.map((sub) => (
                      <li key={sub}>
                        <Link
                          href={`/products?category=${encodeURIComponent(
                            cat.category
                          )}&subCategory=${encodeURIComponent(sub)}`}
                          className="block rounded px-2 py-0.5 text-xs text-ink-muted hover:bg-surface-muted hover:text-brand"
                        >
                          {sub}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
            Brands
          </h3>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {brands.map((brand) => (
              <Link
                key={brand}
                href={`/products?brand=${encodeURIComponent(brand)}`}
                className="rounded-full border border-border-warm bg-surface-muted/60 px-2.5 py-1 text-xs font-medium text-slate-700 hover:border-brand-ring hover:bg-brand-soft hover:text-brand-hover"
              >
                {brand}
              </Link>
            ))}
          </div>
        </div>

        <div>
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-ink-muted">
            Price Range
          </h3>
          <Suspense fallback={<div className="h-16 animate-pulse rounded bg-surface-muted" />}>
            <PriceRangeFilter />
          </Suspense>
        </div>
      </div>
    </FilterPanelWrapper>
  );
}
