import { PROTECTED_PREFIXES, ROLE_HOME_PATHS } from "@/lib/constants/auth";
import type { UserRole } from "@/types/common";

const SEGMENT_LABELS: Record<string, string> = {
  "super-admin": "Super Admin",
  dashboard: "Dashboard",
  institutes: "Institutes",
  create: "Create",
  "institute-admins": "Institute Admins",
  "institute-admin": "Institute Admin",
  profile: "Profile",
};

export interface BreadcrumbItem {
  label: string;
  href: string;
}

export function buildBreadcrumbs(pathname: string): BreadcrumbItem[] {
  const segments = pathname.split("/").filter(Boolean);
  const breadcrumbs: BreadcrumbItem[] = [];

  segments.forEach((segment, index) => {
    const href = `/${segments.slice(0, index + 1).join("/")}`;
    const isDynamic = /^\d+$/.test(segment);

    breadcrumbs.push({
      href,
      label: isDynamic ? "Details" : (SEGMENT_LABELS[segment] ?? segment),
    });
  });

  return breadcrumbs;
}

export function getPageTitle(pathname: string) {
  if (pathname === "/login") {
    return "Sign in";
  }

  if (pathname === "/super-admin/dashboard") {
    return "Super Admin Dashboard";
  }

  if (pathname === "/super-admin/institutes") {
    return "Institutes";
  }

  if (pathname === "/super-admin/institutes/create") {
    return "Create Institute";
  }

  if (/^\/super-admin\/institutes\/\d+$/.test(pathname)) {
    return "Institute Details";
  }

  if (pathname === "/super-admin/institute-admins/create") {
    return "Create Institute Admin";
  }

  if (pathname === "/institute-admin/dashboard") {
    return "Institute Dashboard";
  }

  if (pathname === "/institute-admin/profile") {
    return "Profile";
  }

  const breadcrumbs = buildBreadcrumbs(pathname);

  return breadcrumbs[breadcrumbs.length - 1]?.label ?? "Workspace";
}

export function resolvePostLoginPath(role: UserRole, nextPath?: string | null) {
  if (!nextPath) {
    return ROLE_HOME_PATHS[role];
  }

  if (role === "SUPER_ADMIN" && nextPath.startsWith(PROTECTED_PREFIXES.SUPER_ADMIN)) {
    return nextPath;
  }

  if (role === "INSTITUTE_ADMIN" && nextPath.startsWith(PROTECTED_PREFIXES.INSTITUTE_ADMIN)) {
    return nextPath;
  }

  return ROLE_HOME_PATHS[role];
}
