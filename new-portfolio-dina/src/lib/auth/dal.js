import "server-only";

import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connectDB } from "@/lib/db";
import User from "@/models/User";
import { isSameOrigin } from "./csrf";
import { COOKIE_NAME, verifyToken } from "./token";

// The real authorization boundary. The proxy is only a first gate: it cannot
// see a deleted user, a changed role, or a revoked account.
export const verifySession = cache(async () => {
  const cookieStore = await cookies();
  const claims = await verifyToken(cookieStore.get(COOKIE_NAME)?.value);

  if (!claims?.userId) return null;

  await connectDB();

  const user = await User.findById(claims.userId).select("role").lean();

  if (!user || user.role !== "admin") return null;

  // Never return the whole user document (especially passwordHash).
  return { userId: claims.userId };
});

// For admin pages and layouts: unauthenticated visitors go to the login page.
// Server Actions and Route Handlers must use the variants below instead.
export async function requireAdmin() {
  const session = await verifySession();

  if (!session) redirect("/admin/login");

  return session;
}

// For Server Actions: unauthorized calls throw instead of redirecting.
export async function requireAdminAction() {
  const session = await verifySession();

  if (!session) throw new Error("Unauthorized");

  return session;
}

// For Route Handlers: unauthorized calls get a 401 JSON response.
// Mutating requests also need a matching Origin header.
export async function requireAdminApi(request) {
  const session = await verifySession();

  if (!session) return unauthorizedResponse();

  if (
    request &&
    !["GET", "HEAD", "OPTIONS"].includes(request.method) &&
    !isSameOrigin(request)
  ) {
    return Response.json(
      { error: "Forbidden." },
      { status: 403, headers: { "Cache-Control": "no-store" } },
    );
  }

  return session;
}

function unauthorizedResponse() {
  return Response.json(
    { error: "Unauthorized." },
    { status: 401, headers: { "Cache-Control": "no-store" } },
  );
}
