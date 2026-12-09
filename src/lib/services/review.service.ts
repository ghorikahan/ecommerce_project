import mongoose from "mongoose";
import { connectToDatabase, isDatabaseConfigured } from "@/lib/mongodb";
import { Order } from "@/models/Order";
import { Product } from "@/models/Product";
import { Review } from "@/models/Review";
import { ServiceError } from "@/lib/services/errors";
import type { ReviewDTO } from "@/types";

function serializeReview(doc: Record<string, unknown>): ReviewDTO {
  const userObj = doc.user as Record<string, unknown> | undefined;
  return {
    _id: String(doc._id),
    product: String(doc.product),
    user: {
      _id: String(userObj?._id ?? doc.user ?? ""),
      name: String(userObj?.name ?? "Verified Buyer"),
      image: userObj?.image ? String(userObj.image) : undefined,
    },
    rating: Number(doc.rating ?? 5),
    comment: String(doc.comment ?? ""),
    verifiedPurchase: true,
    createdAt: doc.createdAt
      ? new Date(String(doc.createdAt)).toISOString()
      : new Date().toISOString(),
    updatedAt: doc.updatedAt
      ? new Date(String(doc.updatedAt)).toISOString()
      : new Date().toISOString(),
  };
}

export async function recalculateProductRating(productId: string | mongoose.Types.ObjectId) {
  const pid = new mongoose.Types.ObjectId(String(productId));
  const stats = await Review.aggregate<{ avgRating: number; count: number }>([
    { $match: { product: pid } },
    {
      $group: {
        _id: "$product",
        avgRating: { $avg: "$rating" },
        count: { $sum: 1 },
      },
    },
  ]);

  const avg = stats[0]?.avgRating ? Math.round(stats[0].avgRating * 10) / 10 : 0;
  const count = stats[0]?.count ?? 0;

  await Product.updateOne(
    { _id: pid },
    { $set: { rating: avg, numReviews: count } }
  );
}

export async function listProductReviews(productId: string): Promise<ReviewDTO[]> {
  if (!mongoose.Types.ObjectId.isValid(productId) || !isDatabaseConfigured()) {
    return [];
  }
  try {
    await connectToDatabase();
  } catch {
    return [];
  }

  const docs = await Review.find({ product: productId })
    .populate("user", "name image")
    .sort({ createdAt: -1 })
    .lean();

  return docs.map((doc) => serializeReview(doc as unknown as Record<string, unknown>));
}

export async function canUserReviewProduct(
  userId: string | undefined,
  productId: string
): Promise<{ eligible: boolean; existingReview: ReviewDTO | null }> {
  if (
    !userId ||
    !mongoose.Types.ObjectId.isValid(userId) ||
    !mongoose.Types.ObjectId.isValid(productId)
  ) {
    return { eligible: false, existingReview: null };
  }

  await connectToDatabase();

  const [hasDeliveredOrder, existing] = await Promise.all([
    Order.exists({
      user: userId,
      status: "DELIVERED",
      "items.product": productId,
    }),
    Review.findOne({ product: productId, user: userId })
      .populate("user", "name image")
      .lean(),
  ]);

  return {
    eligible: Boolean(hasDeliveredOrder),
    existingReview: existing
      ? serializeReview(existing as unknown as Record<string, unknown>)
      : null,
  };
}

export async function upsertUserReview(params: {
  userId: string;
  productId: string;
  rating: number;
  comment: string;
}): Promise<ReviewDTO> {
  if (!mongoose.Types.ObjectId.isValid(params.productId)) {
    throw new ServiceError("Product not found.", 404);
  }
  await connectToDatabase();

  const product = await Product.findById(params.productId).select("_id");
  if (!product) {
    throw new ServiceError("Product not found.", 404);
  }

  const hasDeliveredOrder = await Order.exists({
    user: params.userId,
    status: "DELIVERED",
    "items.product": params.productId,
  });

  if (!hasDeliveredOrder) {
    throw new ServiceError(
      "Only customers who have received this product can write a review.",
      403
    );
  }

  const review = await Review.findOneAndUpdate(
    { product: params.productId, user: params.userId },
    { $set: { rating: params.rating, comment: params.comment.trim() } },
    { upsert: true, returnDocument: "after" }
  )
    .populate("user", "name image")
    .lean();

  await recalculateProductRating(params.productId);
  return serializeReview(review as unknown as Record<string, unknown>);
}

export async function deleteReview(
  reviewId: string,
  access: { userId: string; isAdmin: boolean }
): Promise<{ productId: string }> {
  if (!mongoose.Types.ObjectId.isValid(reviewId)) {
    throw new ServiceError("Review not found.", 404);
  }
  await connectToDatabase();

  const review = await Review.findById(reviewId);
  if (!review) {
    throw new ServiceError("Review not found.", 404);
  }

  if (!access.isAdmin && String(review.user) !== access.userId) {
    throw new ServiceError("You can only delete your own review.", 403);
  }

  const productId = String(review.product);
  await Review.deleteOne({ _id: review._id });
  await recalculateProductRating(productId);

  return { productId };
}

export async function listAllReviewsAdmin(page = 1, limit = 20) {
  await connectToDatabase();
  const safePage = Math.max(1, page);
  const safeLimit = Math.min(50, Math.max(1, limit));

  const [docs, total] = await Promise.all([
    Review.find()
      .populate("user", "name email")
      .populate("product", "name")
      .sort({ createdAt: -1 })
      .skip((safePage - 1) * safeLimit)
      .limit(safeLimit)
      .lean(),
    Review.countDocuments(),
  ]);

  return {
    reviews: docs.map((d) => {
      const raw = d as unknown as Record<string, unknown>;
      const userObj = raw.user as Record<string, unknown> | undefined;
      const prodObj = raw.product as Record<string, unknown> | undefined;
      return {
        _id: String(raw._id),
        rating: Number(raw.rating ?? 5),
        comment: String(raw.comment ?? ""),
        createdAt: raw.createdAt ? new Date(String(raw.createdAt)).toISOString() : "",
        userName: String(userObj?.name ?? "Customer"),
        userEmail: String(userObj?.email ?? ""),
        productId: String(prodObj?._id ?? raw.product ?? ""),
        productName: String(prodObj?.name ?? "Product"),
      };
    }),
    total,
    page: safePage,
    totalPages: Math.max(1, Math.ceil(total / safeLimit)),
  };
}
