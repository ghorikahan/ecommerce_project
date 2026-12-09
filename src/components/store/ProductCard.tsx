import Link from "next/link";
import Image from "next/image";
import { Star } from "lucide-react";
import { formatINR } from "@/lib/pricing";
import type { ProductDTO } from "@/types";
import { ProductCardActions } from "@/components/store/ProductCardActions";

export function ProductCard({ product }: { product: ProductDTO }) {
  const primaryImage = product.images[0] || "/images/indiamart-logo.png";

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-border-warm bg-white shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md">
      <Link
        href={`/products/${product._id}`}
        className="relative aspect-square overflow-hidden bg-surface-muted"
      >
        <Image
          src={primaryImage}
          alt={product.name}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover transition-transform duration-300 group-hover:scale-105"
        />
        {product.stock <= 0 && (
          <span className="absolute left-3 top-3 rounded-full bg-rose-600 px-2.5 py-1 text-xs font-semibold text-white">
            Out of Stock
          </span>
        )}
        {product.stock > 0 && product.stock <= 5 && (
          <span className="absolute left-3 top-3 rounded-full bg-amber-500 px-2.5 py-1 text-xs font-semibold text-white">
            Only {product.stock} left
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2 text-xs text-ink-muted">
          <span className="font-medium text-brand">{product.category}</span>
          <span>{product.brand}</span>
        </div>

        <Link
          href={`/products/${product._id}`}
          className="mt-1 line-clamp-2 text-sm font-semibold text-ink hover:text-brand"
        >
          {product.name}
        </Link>

        <div className="mt-auto pt-3">
          <div className="flex items-center justify-between">
            <p className="text-lg font-bold text-ink">
              {formatINR(product.price)}
            </p>
            <div className="flex items-center gap-1 text-xs text-ink-muted">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
              <span className="font-medium">{product.rating.toFixed(1)}</span>
              <span className="text-slate-400">({product.numReviews})</span>
            </div>
          </div>

          <ProductCardActions
            product={{
              _id: product._id,
              name: product.name,
              price: product.price,
              stock: product.stock,
              image: primaryImage,
              defaultVariant: product.variants[0] || "Standard",
            }}
          />
        </div>
      </div>
    </article>
  );
}
