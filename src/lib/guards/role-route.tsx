"use client";

import type { ReactNode } from "react";

import { RoleGate } from "@/components/auth/role-gate";

export function TeacherRouteGuard({ children }: { children: ReactNode }) {
  return <RoleGate allowedRoles={["TEACHER"]}>{children}</RoleGate>;
}

export function StudentRouteGuard({ children }: { children: ReactNode }) {
  return <RoleGate allowedRoles={["STUDENT"]}>{children}</RoleGate>;
}
