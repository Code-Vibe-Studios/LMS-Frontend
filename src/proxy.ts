import { NextResponse, type NextRequest } from "next/server";

import { authCookieNames } from "@/lib/auth/cookie-names";
import { APP_ROUTES, ROLE_ROUTE_ACCESS, getDefaultRouteForRole } from "@/lib/constants/routes";
import type { UserRole } from "@/types/auth";

function getAllowedRoles(pathname: string) {
  return ROLE_ROUTE_ACCESS.find((route) => pathname === route.prefix || pathname.startsWith(`${route.prefix}/`))?.roles;
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const allowedRoles = getAllowedRoles(pathname);

  if (!allowedRoles) {
    return NextResponse.next();
  }

  const token = request.cookies.get(authCookieNames.accessToken)?.value;
  const role = request.cookies.get(authCookieNames.userRole)?.value as UserRole | undefined;

  if (!token || !role) {
    const loginUrl = new URL(APP_ROUTES.login, request.url);
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (!allowedRoles.includes(role)) {
    const fallbackUrl = new URL(getDefaultRouteForRole(role), request.url);
    fallbackUrl.searchParams.set("deniedFrom", pathname);
    return NextResponse.redirect(fallbackUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/super-admin/:path*",
    "/institute-admin/:path*",
    "/dashboard/:path*",
    "/teachers/:path*",
    "/students/:path*",
    "/courses/:path*",
    "/batches/:path*",
    "/teacher/:path*",
    "/student/:path*",
  ],
};
