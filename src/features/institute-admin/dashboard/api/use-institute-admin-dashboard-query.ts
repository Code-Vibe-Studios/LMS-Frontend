"use client";

import { useQuery } from "@tanstack/react-query";

import {
  getInstituteAdminDashboardRequest,
  instituteAdminDashboardQueryKeys,
} from "@/features/institute-admin/dashboard/api/dashboard.service";

export function useInstituteAdminDashboardQuery() {
  return useQuery({
    queryKey: instituteAdminDashboardQueryKeys.summary,
    queryFn: getInstituteAdminDashboardRequest,
  });
}
