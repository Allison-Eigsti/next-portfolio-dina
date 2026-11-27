import { NextResponse } from "next/server";
import { COOKIE_NAME, verifyToken } from "./lib/auth/token";

// First gate only. This checks the JWT signature and expiry, never the DB.
// Real authorization lives in lib/auth/dal.js and is required independently by
// every admin page, Server Action, and Route Handler.
export async function proxy(request) {
  const { pathname } = request.nextUrl;
  const isApi = pathname.startsWith("/api/admin/");
  const isLoginPage = pathname === "/admin/login";
  const session = await verifyToken(request.cookies.get(COOKIE_NAME)?.value);

  if (isApi) {
    if (!session) {
      return NextResponse.json(
        { error: "Unauthorized." },
        { status: 401, headers: { "Cache-Control": "no-store" } },
      );
    }

    return NextResponse.next();
  }

  // Intentionally do NOT redirect a valid user away from /admin/login here.
  // The proxy cannot tell whether that user still exists; the login page's own
  // verifySession() check handles that without creating a redirect loop.
  if (!isLoginPage && !session) {
    return NextResponse.redirect(new URL("/admin/login", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*"],
};
