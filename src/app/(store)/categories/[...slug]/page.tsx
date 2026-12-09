import Link from "next/link";
import {
  getProductFilterOptions,
  listProducts,
} from "@/lib/services/product.service";
import { ProductCard } from "@/components/store/ProductCard";

export const revalidate = 60;

export async function generateStaticParams() {
  const { categories } = await getProductFilterOptions();
  const slugs: Array<{ slug: string[] }> = [];
  for (const cat of categories) {
    const c = cat.category.toLowerCase();
    slugs.push({ slug: [c] });
    for (const sub of cat.subCategories) {
      slugs.push({ slug: [c, sub.toLowerCase()] });
    }
  }
  return slugs;
}

export default async function CategorySlugPage({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}) {
  const { slug } = await params;
  const category = decodeURIComponent(slug[0] ?? "");
  const subCategory = slug[1] ? decodeURIComponent(slug[1]) : undefined;

  const { products, total } = await listProducts({
    category,
    subCategory,
    limit: 24,
  });

  return (
    <div className="space-y-6">
      <nav className="flex items-center gap-2 text-xs text-ink-muted">
        <Link href="/" className="hover:text-brand">
          Home
        </Link>
        <span>/</span>
        <Link href="/categories" className="hover:text-brand">
          Categories
        </Link>
        <span>/</span>
        <Link
          href={`/categories/${encodeURIComponent(category.toLowerCase())}`}
          className="capitalize hover:text-brand"
        >
          {category}
        </Link>
        {subCategory && (
          <>
            <span>/</span>
            <span className="capitalize font-semibold text-ink">
              {subCategory}
            </span>
          </>
        )}
      </nav>

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold capitalize text-ink">
            {subCategory ? `${category} / ${subCategory}` : category}
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            {total} {total === 1 ? "product" : "products"} found
          </p>
        </div>

        <Link
          href={`/products?category=${encodeURIComponent(category)}${
            subCategory ? `&subCategory=${encodeURIComponent(subCategory)}` : ""
          }`}
          className="rounded-xl border border-border-warm bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-surface-muted/60"
        >
          Open with Sidebar Filters
        </Link>
      </div>

      {products.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <h2 className="text-lg font-semibold text-ink">
            No products in this category yet
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            Explore our full catalog or check back soon.
          </p>
          <Link
            href="/products"
            className="mt-4 inline-block rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-hover"
          >
            Browse All Products
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
