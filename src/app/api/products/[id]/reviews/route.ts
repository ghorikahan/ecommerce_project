import { NextResponse } from "next/server";
import { getProductById } from "@/lib/services/product.service";
import { listProductReviews } from "@/lib/services/review.service";
import { handleApiError } from "@/lib/api-helpers";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_req: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const product = await getProductById(id);
    if (!product) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }
    const reviews = await listProductReviews(id);
    return NextResponse.json(
      {
        rating: product.rating,
        numReviews: product.numReviews,
        reviews,
      },
      { status: 200 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
