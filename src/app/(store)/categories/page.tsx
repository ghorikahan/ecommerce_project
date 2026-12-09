import Link from "next/link";
import { getProductFilterOptions } from "@/lib/services/product.service";

export const revalidate = 60;

export default async function CategoriesPage() {
  const { categories } = await getProductFilterOptions();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold text-ink">Categories</h1>
        <p className="mt-1 text-sm text-ink-muted">
          Browse every category and subcategory available in our store.
        </p>
      </div>

      {categories.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border-warm bg-surface p-12 text-center">
          <h2 className="text-lg font-bold text-ink">No categories yet</h2>
          <p className="mt-1 text-sm text-ink-muted">
            Categories will appear automatically once an admin adds products.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => (
            <div
              key={cat.category}
              className="rounded-2xl border border-border-warm bg-white p-6 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <Link
                  href={`/categories/${encodeURIComponent(cat.category.toLowerCase())}`}
                  className="text-xl font-bold text-ink hover:text-brand"
                >
                  {cat.category}
                </Link>
                <span className="rounded-full bg-brand-soft px-3 py-1 text-xs font-semibold text-brand-hover">
                  {cat.count} {cat.count === 1 ? "item" : "items"}
                </span>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                {cat.subCategories.map((sub) => (
                  <Link
                    key={sub}
                    href={`/categories/${encodeURIComponent(
                      cat.category.toLowerCase()
                    )}/${encodeURIComponent(sub.toLowerCase())}`}
                    className="rounded-lg border border-border-warm bg-surface-muted/60 px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-brand-ring hover:bg-brand-soft hover:text-brand-hover"
                  >
                    {sub}
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
