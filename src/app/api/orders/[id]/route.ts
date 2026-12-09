import { NextResponse } from "next/server";
import { getOrderById } from "@/lib/services/order.service";
import { handleApiError, requireApiUser } from "@/lib/api-helpers";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_req: Request, context: RouteContext) {
  try {
    const authCheck = await requireApiUser();
    if (authCheck.errorResponse) return authCheck.errorResponse;

    const { id } = await context.params;
    const order = await getOrderById(id, {
      userId: authCheck.user.id,
      isAdmin: authCheck.user.role === "ADMIN",
    });

    if (!order) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    return NextResponse.json({ order }, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}
