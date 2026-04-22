"use client";

import { useQuery } from "@tanstack/react-query";

import { queryKeys } from "@/lib/api/query-keys";
import { dashboardService } from "@/lib/api/services";

export function useAdminDashboardQuery() {
  return useQuery({
    queryKey: queryKeys.adminSummary,
    queryFn: dashboardService.getAdminSummary,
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
