import Link from "next/link";
import { ArrowRight, ShieldCheck, Truck, RefreshCw, Sparkles } from "lucide-react";
import {
  getProductFilterOptions,
  listProducts,
} from "@/lib/services/product.service";
import { ProductCard } from "@/components/store/ProductCard";

export const revalidate = 60;

export default async function HomePage() {
  const [{ products: topRated }, { products: newest }, { categories }] =
    await Promise.all([
      listProducts({ sort: "rating", limit: 4 }),
      listProducts({ sort: "newest", limit: 4 }),
      getProductFilterOptions(),
    ]);

  return (
    <div className="space-y-14">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-stone-950 via-[#431407] to-teal-950 px-6 py-14 text-white shadow-xl sm:px-12 sm:py-20">
        <div className="max-w-2xl space-y-6">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/20 px-3.5 py-1 text-xs font-semibold text-amber-200 ring-1 ring-amber-400/30">
            <Sparkles className="h-3.5 w-3.5" />
            Cash on Delivery Available Nationwide
          </span>
          <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">
            Everyday Tech, Fashion &amp; Home Essentials.
          </h1>
          <p className="text-base text-stone-200 sm:text-lg">
            Discover top-rated products at honest prices. Shop as a guest or sign in
            to sync your cart, track deliveries, and share verified reviews.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href="/products"
              className="inline-flex items-center gap-2 rounded-xl bg-brand px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-orange-950/30 hover:bg-brand-hover"
            >
              Shop All Products
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/categories"
              className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-6 py-3 text-sm font-semibold text-white hover:bg-white/20"
            >
              Browse Categories
            </Link>
          </div>
        </div>
      </section>

      {/* Value Pillars */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="flex items-start gap-3.5 rounded-2xl border border-border-warm bg-surface p-5 shadow-sm">
          <div className="rounded-xl bg-brand-soft p-2.5 text-brand">
            <Truck className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-ink">Free Shipping ₹1,500+</h2>
            <p className="mt-1 text-xs text-ink-muted">
              Flat ₹99 shipping below ₹1,500 with fast doorstep dispatch.
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3.5 rounded-2xl border border-border-warm bg-surface p-5 shadow-sm">
          <div className="rounded-xl bg-teal-soft p-2.5 text-teal">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-ink">Pay on Delivery</h2>
            <p className="mt-1 text-xs text-ink-muted">
              100% Cash on Delivery — pay only when your order arrives.
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3.5 rounded-2xl border border-border-warm bg-surface p-5 shadow-sm">
          <div className="rounded-xl bg-amber-50 p-2.5 text-amber-700">
            <RefreshCw className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-ink">7-Day Easy Returns</h2>
            <p className="mt-1 text-xs text-ink-muted">
              Request returns directly from your order details within 7 days.
            </p>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-ink">Shop by Category</h2>
            <p className="text-sm text-ink-muted">
              Explore curated collections across every department.
            </p>
          </div>
          <Link
            href="/categories"
            className="text-sm font-semibold text-brand hover:underline"
          >
            All Categories →
          </Link>
        </div>

        {categories.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border-warm bg-white p-8 text-center text-sm text-ink-muted">
            No categories yet. Categories appear automatically when products are added by an admin.
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {categories.map((cat) => (
              <Link
                key={cat.category}
                href={`/categories/${encodeURIComponent(cat.category.toLowerCase())}`}
                className="group rounded-2xl border border-border-warm bg-white p-5 shadow-sm transition-all hover:border-brand-ring hover:shadow-md"
              >
                <p className="text-base font-bold text-ink group-hover:text-brand">
                  {cat.category}
                </p>
                <p className="mt-1 text-xs text-ink-muted">
                  {cat.count} {cat.count === 1 ? "product" : "products"}
                </p>
                <div className="mt-3 flex flex-wrap gap-1">
                  {cat.subCategories.slice(0, 2).map((sub) => (
                    <span
                      key={sub}
                      className="rounded-md bg-surface-muted px-2 py-0.5 text-[11px] font-medium text-ink-muted"
                    >
                      {sub}
                    </span>
                  ))}
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Featured / Top Rated */}
      <section className="space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-ink">Featured Products</h2>
            <p className="text-sm text-ink-muted">
              Products added by our store vendors and admins.
            </p>
          </div>
          <Link
            href="/products?sort=rating"
            className="text-sm font-semibold text-brand hover:underline"
          >
            View all →
          </Link>
        </div>
        {topRated.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border-warm bg-white p-10 text-center space-y-3">
            <p className="text-sm font-semibold text-ink">No featured products yet.</p>
            <p className="text-xs text-ink-muted">
              Sign in as Admin and add products from the Admin Panel to display them here.
            </p>
            <Link
              href="/admin/products/new"
              className="inline-block rounded-xl bg-brand px-5 py-2.5 text-xs font-semibold text-white hover:bg-brand-hover"
            >
              Add First Product
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {topRated.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* New Arrivals */}
      {newest.length > 0 && (
        <section className="space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-ink">New Arrivals</h2>
              <p className="text-sm text-ink-muted">Fresh additions to our catalog.</p>
            </div>
            <Link
              href="/products?sort=newest"
              className="text-sm font-semibold text-brand hover:underline"
            >
              Explore new →
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {newest.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
