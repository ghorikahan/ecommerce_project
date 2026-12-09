import { NextResponse } from "next/server";
import { listOrders } from "@/lib/services/order.service";
import { handleApiError, requireApiUser } from "@/lib/api-helpers";

export async function GET(req: Request) {
  try {
    const authCheck = await requireApiUser();
    if (authCheck.errorResponse) return authCheck.errorResponse;

    const { searchParams } = new URL(req.url);
    const isAdmin = authCheck.user.role === "ADMIN";

    const result = await listOrders({
      userId: authCheck.user.id,
      isAdmin,
      statusFilter: searchParams.get("status") ?? "ALL",
      search: searchParams.get("search") ?? undefined,
      page: Number(searchParams.get("page") ?? 1),
      limit: Number(searchParams.get("limit") ?? 10),
    });

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}
