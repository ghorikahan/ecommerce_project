import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import {
  deleteProduct,
  getProductById,
  updateProduct,
} from "@/lib/services/product.service";
import { productApiSchema } from "@/lib/validations/product.schema";
import { handleApiError, parseJsonBody, requireApiAdmin } from "@/lib/api-helpers";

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
    return NextResponse.json({ product }, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PUT(req: Request, context: RouteContext) {
  try {
    const authCheck = await requireApiAdmin();
    if (authCheck.errorResponse) return authCheck.errorResponse;

    const bodyCheck = await parseJsonBody(req);
    if (bodyCheck.errorResponse) return bodyCheck.errorResponse;

    const parsed = productApiSchema.safeParse(bodyCheck.data);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Validation failed.",
          fieldErrors: z.flattenError(parsed.error).fieldErrors,
        },
        { status: 400 }
      );
    }

    const { id } = await context.params;
    const updated = await updateProduct(id, parsed.data);
    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath(`/products/${id}`);
    revalidatePath("/categories");

    return NextResponse.json({ product: updated }, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(req: Request, context: RouteContext) {
  try {
    const authCheck = await requireApiAdmin();
    if (authCheck.errorResponse) return authCheck.errorResponse;

    const bodyCheck = await parseJsonBody(req);
    if (bodyCheck.errorResponse) return bodyCheck.errorResponse;

    const parsed = productApiSchema.partial().safeParse(bodyCheck.data);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Validation failed.",
          fieldErrors: z.flattenError(parsed.error).fieldErrors,
        },
        { status: 400 }
      );
    }

    const { id } = await context.params;
    const updated = await updateProduct(id, parsed.data);
    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath(`/products/${id}`);
    revalidatePath("/categories");

    return NextResponse.json({ product: updated }, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(_req: Request, context: RouteContext) {
  try {
    const authCheck = await requireApiAdmin();
    if (authCheck.errorResponse) return authCheck.errorResponse;

    const { id } = await context.params;
    await deleteProduct(id);
    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath(`/products/${id}`);
    revalidatePath("/categories");

    return new NextResponse(null, { status: 204 });
  } catch (error) {
    return handleApiError(error);
  }
}
