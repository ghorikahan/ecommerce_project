import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CheckCircle2, Star, Truck, XCircle } from "lucide-react";
import {
  getActiveProductIds,
  getProductById,
} from "@/lib/services/product.service";
import { formatINR } from "@/lib/pricing";
import { ProductDetailActions } from "@/components/store/ProductDetailActions";
import { ProductReviewsSection } from "@/components/store/ProductReviewsSection";
import { RelatedProductsSection } from "@/components/store/RelatedProductsSection";

export const revalidate = 60;

export async function generateStaticParams() {
  const ids = await getActiveProductIds(12);
  return ids.map((id) => ({ id }));
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await getProductById(id);

  if (!product) {
    notFound();
  }

  const primaryImage = product.images[0] || "/images/indiamart-logo.png";

  return (
    <div className="space-y-10">
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
        <Link href="/" className="hover:text-brand">
          Home
        </Link>
        <span>/</span>
        <Link
          href={`/categories/${encodeURIComponent(product.category.toLowerCase())}`}
          className="hover:text-brand"
        >
          {product.category}
        </Link>
        <span>/</span>
        <Link
          href={`/categories/${encodeURIComponent(
            product.category.toLowerCase()
          )}/${encodeURIComponent(product.subCategory.toLowerCase())}`}
          className="hover:text-brand"
        >
          {product.subCategory}
        </Link>
        <span>/</span>
        <span className="font-medium text-ink">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 gap-8 rounded-3xl border border-border-warm bg-white p-6 shadow-sm md:grid-cols-2">
        <div className="space-y-3">
          <div className="relative aspect-square overflow-hidden rounded-2xl bg-surface-muted">
            <Image
              src={primaryImage}
              alt={product.name}
              fill
              priority
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
          {product.images.length > 1 && (
            <div className="grid grid-cols-4 gap-2">
              {product.images.map((img, idx) => (
                <div
                  key={`${img}-${idx}`}
                  className="relative aspect-square overflow-hidden rounded-xl border border-border-warm bg-surface-muted/60"
                >
                  <Image src={img} alt={`${product.name} view ${idx + 1}`} fill className="object-cover" />
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-brand">
              <span>{product.brand}</span>
              <span>•</span>
              <span>{product.category}</span>
            </div>

            <h1 className="text-2xl font-extrabold text-ink sm:text-3xl">
              {product.name}
            </h1>

            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1 rounded-lg bg-amber-50 px-2.5 py-1 text-sm font-semibold text-amber-800">
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                <span>{product.rating.toFixed(1)}</span>
              </div>
              <span className="text-sm text-ink-muted">
                {product.numReviews} verified{" "}
                {product.numReviews === 1 ? "review" : "reviews"}
              </span>
            </div>

            <p className="text-3xl font-extrabold text-ink">
              {formatINR(product.price)}
            </p>

            <div className="flex items-center gap-2 text-sm">
              {product.stock > 0 ? (
                <span className="inline-flex items-center gap-1.5 font-medium text-emerald-700">
                  <CheckCircle2 className="h-4 w-4" />
                  In Stock ({product.stock} available)
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 font-medium text-rose-600">
                  <XCircle className="h-4 w-4" />
                  Currently Out of Stock
                </span>
              )}
            </div>

            <p className="text-sm leading-relaxed text-ink-muted">
              {product.description}
            </p>

            <div className="flex items-center gap-2 rounded-xl bg-surface-muted/60 px-3.5 py-2.5 text-xs text-ink-muted">
              <Truck className="h-4 w-4 text-brand shrink-0" />
              <span>
                Cash on Delivery eligible • Free delivery on orders ₹1,500 or more
              </span>
            </div>
          </div>

          <ProductDetailActions product={product} />
        </div>
      </div>

      <Suspense
        fallback={
          <div className="h-48 animate-pulse rounded-2xl border border-border-warm bg-white p-6" />
        }
      >
        <ProductReviewsSection
          productId={product._id}
          averageRating={product.rating}
          numReviews={product.numReviews}
        />
      </Suspense>

      <Suspense
        fallback={
          <div className="h-64 animate-pulse rounded-2xl border border-border-warm bg-white p-6" />
        }
      >
        <RelatedProductsSection
          productId={product._id}
          category={product.category}
        />
      </Suspense>
    </div>
  );
}
