import { NextResponse } from "next/server";
import { getCurrentUser, type SessionUser } from "@/lib/auth-helpers";
import { ServiceError } from "@/lib/services/errors";

export async function parseJsonBody<T = unknown>(
  req: Request
): Promise<{ data?: T; errorResponse?: NextResponse }> {
  try {
    const data = (await req.json()) as T;
    return { data };
  } catch {
    return {
      errorResponse: NextResponse.json(
        { error: "Malformed JSON request body." },
        { status: 400 }
      ),
    };
  }
}

export async function requireApiUser(): Promise<
  { user: SessionUser; errorResponse?: never } | { user?: never; errorResponse: NextResponse }
> {
  const user = await getCurrentUser();
  if (!user) {
    return {
      errorResponse: NextResponse.json({ error: "Unauthorized. Please log in." }, { status: 401 }),
    };
  }
  return { user };
}

export async function requireApiAdmin(): Promise<
  { user: SessionUser; errorResponse?: never } | { user?: never; errorResponse: NextResponse }
> {
  const user = await getCurrentUser();
  if (!user) {
    return {
      errorResponse: NextResponse.json({ error: "Unauthorized. Please log in." }, { status: 401 }),
    };
  }
  if (user.role !== "ADMIN") {
    return {
      errorResponse: NextResponse.json({ error: "Forbidden. Admin access required." }, { status: 403 }),
    };
  }
  return { user };
}

export function handleApiError(error: unknown): NextResponse {
  if (error instanceof ServiceError) {
    return NextResponse.json({ error: error.message }, { status: error.statusCode });
  }
  console.error("API error:", error);
  return NextResponse.json({ error: "Internal server error." }, { status: 500 });
}
