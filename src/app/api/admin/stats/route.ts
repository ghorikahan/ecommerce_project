import { NextResponse } from "next/server";
import { getAdminDashboardStats } from "@/lib/services/stats.service";
import { handleApiError, requireApiAdmin } from "@/lib/api-helpers";

export async function GET() {
  try {
    const authCheck = await requireApiAdmin();
    if (authCheck.errorResponse) return authCheck.errorResponse;

    const stats = await getAdminDashboardStats();
    return NextResponse.json(stats, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}
