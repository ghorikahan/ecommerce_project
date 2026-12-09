import Link from "next/link";
import { Star } from "lucide-react";
import { listAllReviewsAdmin } from "@/lib/services/review.service";
import { DeleteReviewButton } from "@/components/admin/DeleteReviewButton";

export const dynamic = "force-dynamic";

export default async function AdminReviewsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const params = await searchParams;
  const page = Math.max(1, Number(params.page) || 1);
  const { reviews, total, totalPages } = await listAllReviewsAdmin(page, 20);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Reviews</h1>
        <p className="text-sm text-slate-500">
          Moderate verified buyer reviews ({total} total). Deleting a review
          recalculates the product rating.
        </p>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {reviews.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            No customer reviews yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Rating</th>
                  <th className="px-4 py-3">Comment</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {reviews.map((rev) => (
                  <tr key={rev._id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-semibold text-blue-600">
                      <Link href={`/products/${rev.productId}`}>
                        {rev.productName}
                      </Link>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-900">{rev.userName}</p>
                      <p className="text-xs text-slate-500">{rev.userEmail}</p>
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center gap-1 font-semibold">
                        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                        {rev.rating}
                      </span>
                    </td>
                    <td className="px-4 py-3 max-w-md text-slate-700">
                      {rev.comment}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-500">
                      {rev.createdAt
                        ? new Date(rev.createdAt).toLocaleDateString("en-IN")
                        : "—"}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <DeleteReviewButton reviewId={rev._id} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {totalPages > 1 && (
        <div className="flex justify-center gap-2">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
            <Link
              key={p}
              href={`/admin/reviews?page=${p}`}
              className={`rounded-lg px-3.5 py-2 text-xs font-semibold ${
                p === page
                  ? "bg-blue-600 text-white"
                  : "border border-slate-200 bg-white text-slate-700"
              }`}
            >
              {p}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
