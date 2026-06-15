import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { verifyToken } from "./app/lib/jwt";
export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isProtectedApi =
    pathname.startsWith("/api/upload") ||
    (pathname.startsWith("/api/products") && request.method !== "GET");

  const isAdminPage = pathname.startsWith("/admin/dashboard");

  if (isProtectedApi || isAdminPage) {
    const token = request.cookies.get("auvra_token")?.value;
    const payload = token ? await verifyToken(token) : null;

    if (!payload || payload.role !== "admin") {
      if (pathname.startsWith("/api/")) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
      return NextResponse.redirect(new URL("/admin/login", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/dashboard/:path*", "/api/products/:path*", "/api/upload"],
};
