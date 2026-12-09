import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth-helpers";
import { canUserReviewProduct } from "@/lib/services/review.service";
import { handleApiError } from "@/lib/api-helpers";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { authenticated: false, eligible: false, existingReview: null },
        { status: 200 }
      );
    }

    const { id } = await context.params;
    const result = await canUserReviewProduct(user.id, id);
    return NextResponse.json(
      {
        authenticated: true,
        eligible: result.eligible,
        existingReview: result.existingReview,
      },
      { status: 200 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
