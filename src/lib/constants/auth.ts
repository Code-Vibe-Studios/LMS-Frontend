import type { UserRole } from "@/types/common";

export const AUTH_STORAGE_KEY = "lms-auth-session";

export const AUTH_COOKIE_KEYS = {
  token: "lms_access_token",
  role: "lms_user_role",
} as const;

export const AUTH_UNAUTHORIZED_EVENT = "lms:auth:unauthorized";

export const ROLE_HOME_PATHS: Record<UserRole, string> = {
  SUPER_ADMIN: "/super-admin/dashboard",
  INSTITUTE_ADMIN: "/institute-admin/dashboard",
  TEACHER: "/login",
  STUDENT: "/login",
};

export const PUBLIC_ONLY_ROUTES = ["/login"];

export const PROTECTED_PREFIXES = {
  SUPER_ADMIN: "/super-admin",
  INSTITUTE_ADMIN: "/institute-admin",
} as const;
