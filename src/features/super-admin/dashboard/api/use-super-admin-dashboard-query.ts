"use client";

import { useQuery } from "@tanstack/react-query";

import {
  getSuperAdminDashboardRequest,
  superAdminDashboardQueryKeys,
} from "@/features/super-admin/dashboard/api/dashboard.service";

export function useSuperAdminDashboardQuery() {
  return useQuery({
    queryKey: superAdminDashboardQueryKeys.summary,
    queryFn: getSuperAdminDashboardRequest,
  });
}
