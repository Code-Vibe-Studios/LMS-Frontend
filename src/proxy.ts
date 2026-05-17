import { NextResponse, type NextRequest } from "next/server";

import { authCookieNames } from "@/lib/auth/cookie-names";

type UserRole = "SUPER_ADMIN" | "INSTITUTE_ADMIN" | "MANAGER" | "TEACHER" | "STUDENT";

const APP_ROUTES = {
  login: "/login",
  profile: "/profile",
  superAdminRoot: "/super-admin",
  superAdminDashboard: "/super-admin/dashboard",
  instituteAdminRoot: "/institute-admin",
  adminDashboard: "/dashboard",
  teacherRoot: "/teacher",
  teacherDashboard: "/teacher/dashboard",
  studentRoot: "/student",
  studentDashboard: "/student/dashboard",
} as const;

const ROLE_ROUTE_ACCESS: Array<{ prefix: string; roles: UserRole[] }> = [
  { prefix: APP_ROUTES.profile, roles: ["SUPER_ADMIN", "INSTITUTE_ADMIN", "MANAGER", "TEACHER", "STUDENT"] },
  { prefix: APP_ROUTES.superAdminRoot, roles: ["SUPER_ADMIN"] },
  { prefix: APP_ROUTES.instituteAdminRoot, roles: ["INSTITUTE_ADMIN", "MANAGER"] },
  { prefix: APP_ROUTES.adminDashboard, roles: ["INSTITUTE_ADMIN", "MANAGER"] },
  { prefix: "/teachers", roles: ["INSTITUTE_ADMIN", "MANAGER"] },
  { prefix: "/students", roles: ["INSTITUTE_ADMIN", "MANAGER"] },
  { prefix: "/courses", roles: ["INSTITUTE_ADMIN", "MANAGER"] },
  { prefix: "/batches", roles: ["INSTITUTE_ADMIN", "MANAGER"] },
  { prefix: APP_ROUTES.teacherRoot, roles: ["TEACHER"] },
  { prefix: APP_ROUTES.studentRoot, roles: ["STUDENT"] },
];

function getAllowedRoles(pathname: string) {
  return ROLE_ROUTE_ACCESS.find((route) => pathname === route.prefix || pathname.startsWith(`${route.prefix}/`))?.roles;
}

function getDefaultRouteForRole(role?: UserRole | null) {
  switch (role) {
    case "SUPER_ADMIN":
      return APP_ROUTES.superAdminDashboard;
    case "INSTITUTE_ADMIN":
    case "MANAGER":
      return APP_ROUTES.adminDashboard;
    case "TEACHER":
      return APP_ROUTES.teacherDashboard;
    case "STUDENT":
      return APP_ROUTES.studentDashboard;
    default:
      return APP_ROUTES.login;
  }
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
    "/profile/:path*",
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
