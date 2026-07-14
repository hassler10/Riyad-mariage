import { NextRequest, NextResponse } from "next/server";
import { SESSION_COOKIE, verifyAdminSessionToken } from "@/lib/admin-auth";
import { isAllowedRequestOrigin } from "@/lib/security";

const isPublicPath = (pathname: string) =>
  pathname.startsWith("/public") ||
  pathname === "/admin/login" ||
  pathname.startsWith("/api/public") ||
  pathname.startsWith("/api/auth") ||
  pathname === "/api/health";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (isPublicPath(pathname)) {
    return NextResponse.next();
  }

  const isMutation = !["GET", "HEAD", "OPTIONS"].includes(request.method);
  if (isMutation && pathname.startsWith("/api/") && !isAllowedRequestOrigin(request)) {
    return NextResponse.json({ error: "Origine de requête refusée" }, { status: 403 });
  }

  const sessionToken = request.cookies.get(SESSION_COOKIE)?.value;
  if (!(await verifyAdminSessionToken(sessionToken))) {
    if (pathname.startsWith("/api/")) {
      return NextResponse.json(
        { error: "Authentification administrateur requise" },
        { status: 401 },
      );
    }

    const loginUrl = new URL("/admin/login", request.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  const response = NextResponse.next();
  response.headers.set("Cache-Control", "no-store");
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
