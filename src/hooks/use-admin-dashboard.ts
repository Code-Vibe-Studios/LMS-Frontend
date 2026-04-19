"use client";

import { useQuery } from "@tanstack/react-query";

import { queryKeys } from "@/lib/api/query-keys";
import { dashboardService } from "@/lib/api/services";
import type { UserRole } from "@/types/auth";

export function useAdminDashboardQuery(role?: UserRole | null) {
  return useQuery({
    queryKey: queryKeys.adminSummary(role ?? "anonymous"),
    queryFn: () => (role === "SUPER_ADMIN" ? dashboardService.getSuperAdminSummary() : dashboardService.getAdminSummary()),
    enabled: Boolean(role),
  });
}

export function useTeacherDashboardQuery() {
  return useQuery({
    queryKey: queryKeys.teacherSummary,
    queryFn: dashboardService.getTeacherSummary,
  });
}

export function useStudentDashboardQuery() {
  return useQuery({
    queryKey: queryKeys.studentSummary,
    queryFn: dashboardService.getStudentSummary,
  });
}
