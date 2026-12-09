"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth-helpers";
import { deleteReview, upsertUserReview } from "@/lib/services/review.service";
import { ServiceError } from "@/lib/services/errors";
import { reviewSchema, type ReviewInput } from "@/lib/validations/review.schema";
import type { ActionResult, ReviewDTO } from "@/types";

export async function upsertReviewAction(
  productId: string,
  input: ReviewInput
): Promise<ActionResult<ReviewDTO>> {
  const user = await getCurrentUser();
  if (!user) {
    return { success: false, message: "Please log in to write a review." };
  }

  const parsed = reviewSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      message: "Please fix the review errors.",
      fieldErrors: z.flattenError(parsed.error).fieldErrors,
    };
  }

  try {
    const review = await upsertUserReview({
      userId: user.id,
      productId,
      rating: parsed.data.rating,
      comment: parsed.data.comment,
    });

    revalidatePath(`/products/${productId}`);
    revalidatePath("/products");
    revalidatePath("/admin/reviews");

    return {
      success: true,
      message: "Your review has been saved.",
      data: review,
    };
  } catch (error) {
    if (error instanceof ServiceError) {
      return { success: false, message: error.message };
    }
    return { success: false, message: "Could not save review." };
  }
}

export async function deleteReviewAction(
  reviewId: string
): Promise<ActionResult> {
  const user = await getCurrentUser();
  if (!user) {
    return { success: false, message: "Unauthorized." };
  }

  try {
    const { productId } = await deleteReview(reviewId, {
      userId: user.id,
      isAdmin: user.role === "ADMIN",
    });

    revalidatePath(`/products/${productId}`);
    revalidatePath("/products");
    revalidatePath("/admin/reviews");

    return { success: true, message: "Review deleted." };
  } catch (error) {
    if (error instanceof ServiceError) {
      return { success: false, message: error.message };
    }
    return { success: false, message: "Could not delete review." };
  }
}
