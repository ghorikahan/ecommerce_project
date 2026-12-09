import { BadgeCheck, Star } from "lucide-react";
import { listProductReviews } from "@/lib/services/review.service";
import { VerifiedReviewBox } from "@/components/store/VerifiedReviewBox";

export async function ProductReviewsSection({
  productId,
  averageRating,
  numReviews,
}: {
  productId: string;
  averageRating: number;
  numReviews: number;
}) {
  const reviews = await listProductReviews(productId);

  return (
    <section className="rounded-2xl border border-border-warm bg-white p-6 shadow-sm space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-border-warm/60 pb-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold text-ink">Customer Reviews</h2>
          <p className="text-sm text-ink-muted">
            Verified reviews from customers who received this item.
          </p>
        </div>
        <div className="flex items-center gap-2 rounded-xl bg-amber-50 px-4 py-2">
          <Star className="h-5 w-5 fill-amber-400 text-amber-400" />
          <span className="text-lg font-bold text-ink">
            {averageRating.toFixed(1)}
          </span>
          <span className="text-sm text-ink-muted">
            ({numReviews} {numReviews === 1 ? "review" : "reviews"})
          </span>
        </div>
      </div>

      <VerifiedReviewBox productId={productId} />

      {reviews.length === 0 ? (
        <p className="py-4 text-sm text-ink-muted">
          No reviews yet. Be the first verified buyer to review this product!
        </p>
      ) : (
        <ul className="divide-y divide-slate-100">
          {reviews.map((rev) => (
            <li key={rev._id} className="py-4 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-ink text-sm">
                    {rev.user.name}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700">
                    <BadgeCheck className="h-3.5 w-3.5" />
                    Verified Purchase
                  </span>
                </div>
                <span className="text-xs text-slate-400">
                  {new Date(rev.createdAt).toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </span>
              </div>

              <div className="flex items-center gap-0.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className={`h-4 w-4 ${
                      star <= rev.rating
                        ? "fill-amber-400 text-amber-400"
                        : "text-slate-200"
                    }`}
                  />
                ))}
              </div>

              <p className="text-sm text-slate-700 leading-relaxed">{rev.comment}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
