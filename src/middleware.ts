import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { verifyToken, AUTH_COOKIE } from "@/lib/auth";
import { UserRole } from "@prisma/client";

const publicPaths = ["/", "/login"];

const rolePaths: Record<UserRole, string> = {
  PARENT: "/parent",
  DRIVER: "/driver",
  ACTIVITY_CENTRE: "/activity",
  ADMIN: "/admin",
};

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (
    pathname.startsWith("/api") ||
    pathname.startsWith("/_next") ||
    pathname.includes(".")
  ) {
    return NextResponse.next();
  }

  const token = request.cookies.get(AUTH_COOKIE)?.value;
  const session = token ? await verifyToken(token) : null;

  if (publicPaths.includes(pathname)) {
    if (session && pathname === "/login") {
      return NextResponse.redirect(
        new URL(rolePaths[session.role], request.url)
      );
    }
    return NextResponse.next();
  }

  if (!session) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  const rolePrefix = rolePaths[session.role];
  if (
    pathname.startsWith("/parent") ||
    pathname.startsWith("/driver") ||
    pathname.startsWith("/activity") ||
    pathname.startsWith("/admin")
  ) {
    if (!pathname.startsWith(rolePrefix) && session.role !== "ADMIN") {
      return NextResponse.redirect(new URL(rolePrefix, request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
