import { NextResponse } from "next/server";
import { z } from "zod";
import {
  getUserCart,
  mergeAndSaveUserCart,
  replaceUserCart,
} from "@/lib/services/cart.service";
import { cartSyncSchema } from "@/lib/validations/cart.schema";
import { handleApiError, parseJsonBody, requireApiUser } from "@/lib/api-helpers";

const cartPutBodySchema = cartSyncSchema.extend({
  mode: z.enum(["merge", "replace"]).optional().default("merge"),
});

export async function GET() {
  try {
    const authCheck = await requireApiUser();
    if (authCheck.errorResponse) return authCheck.errorResponse;

    const items = await getUserCart(authCheck.user.id);
    return NextResponse.json({ items }, { status: 200 });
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

    const parsed = cartPutBodySchema.safeParse(bodyCheck.data);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Invalid cart items.",
          fieldErrors: z.flattenError(parsed.error).fieldErrors,
        },
        { status: 400 }
      );
    }

    const items =
      parsed.data.mode === "replace"
        ? await replaceUserCart(authCheck.user.id, parsed.data.items)
        : await mergeAndSaveUserCart(authCheck.user.id, parsed.data.items);

    return NextResponse.json({ items }, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}
