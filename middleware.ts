import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

import {
  AUTH_COOKIE_KEYS,
  PROTECTED_PREFIXES,
  PUBLIC_ONLY_ROUTES,
  ROLE_HOME_PATHS,
} from "./src/lib/constants/auth";
import type { UserRole } from "./src/types/common";

function getRoleHome(role?: string | null) {
  if (!role) {
    return "/login";
  }

  return ROLE_HOME_PATHS[(role as UserRole) ?? "STUDENT"] ?? "/login";
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const accessToken = request.cookies.get(AUTH_COOKIE_KEYS.token)?.value;
  const role = request.cookies.get(AUTH_COOKIE_KEYS.role)?.value;

  if (pathname === "/") {
    const url = request.nextUrl.clone();
    url.pathname = accessToken ? getRoleHome(role) : "/login";
    return NextResponse.redirect(url);
  }

  if (PUBLIC_ONLY_ROUTES.includes(pathname)) {
    if (accessToken) {
      const url = request.nextUrl.clone();
      url.pathname = getRoleHome(role);
      return NextResponse.redirect(url);
    }

    return NextResponse.next();
  }

  const isSuperAdminRoute = pathname.startsWith(PROTECTED_PREFIXES.SUPER_ADMIN);
  const isInstituteAdminRoute = pathname.startsWith(PROTECTED_PREFIXES.INSTITUTE_ADMIN);

  if ((isSuperAdminRoute || isInstituteAdminRoute) && !accessToken) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }

  if (isSuperAdminRoute && role !== "SUPER_ADMIN") {
    const url = request.nextUrl.clone();
    url.pathname = getRoleHome(role);
    return NextResponse.redirect(url);
  }

  if (isInstituteAdminRoute && role !== "INSTITUTE_ADMIN") {
    const url = request.nextUrl.clone();
    url.pathname = getRoleHome(role);
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/", "/login", "/super-admin/:path*", "/institute-admin/:path*"],
};
