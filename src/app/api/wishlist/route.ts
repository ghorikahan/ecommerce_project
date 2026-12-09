import { NextResponse } from "next/server";
import { z } from "zod";
import {
  getUserWishlistProducts,
  setUserWishlist,
  syncUserWishlist,
} from "@/lib/services/user.service";
import { handleApiError, parseJsonBody, requireApiUser } from "@/lib/api-helpers";

const wishlistBodySchema = z.object({
  productIds: z.array(z.string()).max(200),
  mode: z.enum(["merge", "replace"]).optional().default("merge"),
});

export async function GET() {
  try {
    const authCheck = await requireApiUser();
    if (authCheck.errorResponse) return authCheck.errorResponse;

    const products = await getUserWishlistProducts(authCheck.user.id);
    return NextResponse.json(
      { productIds: products.map((p) => p._id), products },
      { status: 200 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PUT(req: Request) {
  try {
    const authCheck = await requireApiUser();
    if (authCheck.errorResponse) return authCheck.errorResponse;

    const bodyCheck = await parseJsonBody(req);
    if (bodyCheck.errorResponse) return bodyCheck.errorResponse;

    const parsed = wishlistBodySchema.safeParse(bodyCheck.data);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid wishlist data." }, { status: 400 });
    }

    const productIds =
      parsed.data.mode === "replace"
        ? await setUserWishlist(authCheck.user.id, parsed.data.productIds)
        : await syncUserWishlist(authCheck.user.id, parsed.data.productIds);

    return NextResponse.json({ productIds }, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}