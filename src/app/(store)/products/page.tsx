import Link from "next/link";
import { Suspense } from "react";
import { listProducts } from "@/lib/services/product.service";
import { ProductCard } from "@/components/store/ProductCard";
import { ProductSearchControls } from "@/components/store/ProductSearchControls";

export const revalidate = 60;

interface ProductsPageProps {
  searchParams: Promise<{
    search?: string;
    page?: string;
    sort?: string;
    category?: string;
    subCategory?: string;
    brand?: string;
    minPrice?: string;
    maxPrice?: string;
  }>;
}

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  const params = await searchParams;
  const page = Math.max(1, Number(params.page) || 1);

  const result = await listProducts({
    search: params.search,
    category: params.category,
    subCategory: params.subCategory,
    brand: params.brand,
    minPrice: params.minPrice ? Number(params.minPrice) : undefined,
    maxPrice: params.maxPrice ? Number(params.maxPrice) : undefined,
    sort: params.sort,
    page,
    limit: 9,
  });

  const buildPageHref = (targetPage: number) => {
    const query = new URLSearchParams();
    if (params.search) query.set("search", params.search);
    if (params.sort) query.set("sort", params.sort);
    if (params.category) query.set("category", params.category);
    if (params.subCategory) query.set("subCategory", params.subCategory);
    if (params.brand) query.set("brand", params.brand);
    if (params.minPrice) query.set("minPrice", params.minPrice);
    if (params.maxPrice) query.set("maxPrice", params.maxPrice);
    query.set("page", String(targetPage));
    return `/products?${query.toString()}`;
  };

  const activeFilters = [
    params.category && `Category: ${params.category}`,
    params.subCategory && `Subcategory: ${params.subCategory}`,
    params.brand && `Brand: ${params.brand}`,
    params.search && `Search: "${params.search}"`,
    params.minPrice && `Min: ₹${params.minPrice}`,
    params.maxPrice && `Max: ₹${params.maxPrice}`,
  ].filter(Boolean) as string[];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-ink">All Products</h1>
          <p className="text-sm text-ink-muted">
            Showing {result.products.length} of {result.total} products
          </p>
        </div>

        {activeFilters.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            {activeFilters.map((label) => (
              <span
                key={label}
                className="rounded-full bg-brand-soft px-3 py-1 text-xs font-medium text-brand-hover"
              >
                {label}
              </span>
            ))}
            <Link
              href="/products"
              className="text-xs font-semibold text-rose-600 hover:underline"
            >
              Clear filters
            </Link>
          </div>
        )}
      </div>

      <Suspense fallback={<div className="h-16 animate-pulse rounded-2xl bg-slate-200" />}>
        <ProductSearchControls />
      </Suspense>

      {result.products.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <h2 className="text-lg font-semibold text-ink">No products found</h2>
          <p className="mt-1 text-sm text-ink-muted">
            Try clearing some filters or searching for another term.
          </p>
          <Link
            href="/products"
            className="mt-4 inline-block rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-hover"
          >
            View All Products
          </Link>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {result.products.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>

          {result.totalPages > 1 && (
            <nav
              aria-label="Pagination"
              className="flex items-center justify-center gap-2 pt-4"
            >
              <Link
                href={buildPageHref(Math.max(1, result.page - 1))}
                aria-disabled={result.page <= 1}
                className={`rounded-lg border px-3.5 py-2 text-sm font-medium ${
                  result.page <= 1
                    ? "pointer-events-none border-border-warm text-slate-300"
                    : "border-border-warm bg-white text-slate-700 hover:bg-surface-muted/60"
                }`}
              >
                Previous
              </Link>

              {Array.from({ length: result.totalPages }, (_, idx) => idx + 1).map(
                (p) => (
                  <Link
                    key={p}
                    href={buildPageHref(p)}
                    className={`rounded-lg px-3.5 py-2 text-sm font-semibold ${
                      p === result.page
                        ? "bg-brand text-white"
                        : "border border-border-warm bg-white text-slate-700 hover:bg-surface-muted/60"
                    }`}
                  >
                    {p}
                  </Link>
                )
              )}

              <Link
                href={buildPageHref(Math.min(result.totalPages, result.page + 1))}
                aria-disabled={result.page >= result.totalPages}
                className={`rounded-lg border px-3.5 py-2 text-sm font-medium ${
                  result.page >= result.totalPages
                    ? "pointer-events-none border-border-warm text-slate-300"
                    : "border-border-warm bg-white text-slate-700 hover:bg-surface-muted/60"
                }`}
              >
                Next
              </Link>
            </nav>
          )}
        </>
      )}
    </div>
  );
}
