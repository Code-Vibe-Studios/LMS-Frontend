import type { UserRole } from "@/types/auth";

export type InstituteOperationalRole = Extract<UserRole, "INSTITUTE_ADMIN" | "MANAGER">;
export type InstituteCreatableUserRole = Extract<UserRole, "TEACHER" | "MANAGER">;

export const INSTITUTE_OPERATION_ROLES: InstituteOperationalRole[] = ["INSTITUTE_ADMIN", "MANAGER"];

export function canManageInstituteOperations(role?: UserRole | null) {
  return role === "INSTITUTE_ADMIN" || role === "MANAGER";
}

export function canManagePrivilegedInstituteUsers(role?: UserRole | null) {
  return role === "INSTITUTE_ADMIN";
}

export function canCreateManager(role?: UserRole | null) {
  return role === "INSTITUTE_ADMIN";
}

export function getCreatableInstituteUserRoles(role?: UserRole | null): InstituteCreatableUserRole[] {
  return canCreateManager(role) ? ["TEACHER", "MANAGER"] : ["TEACHER"];
}

export function canDeactivateUser(currentRole?: UserRole | null, targetRole?: UserRole | null) {
  if (!currentRole || !targetRole) {
    return false;
  }

  if (currentRole === "SUPER_ADMIN") {
    return targetRole !== "SUPER_ADMIN";
  }

  if (currentRole === "INSTITUTE_ADMIN") {
    return targetRole === "MANAGER" || targetRole === "TEACHER" || targetRole === "STUDENT";
  }

  if (currentRole === "MANAGER") {
    return targetRole === "TEACHER" || targetRole === "STUDENT";
  }

  return false;
}
