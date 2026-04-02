import { apiClient } from "@/lib/api/client";
import type { ApiResponse } from "@/types/api";
import type { InstituteAdminDashboardData } from "@/types/dashboard";

export const instituteAdminDashboardQueryKeys = {
  summary: ["institute-admin", "dashboard"] as const,
};

export async function getInstituteAdminDashboardRequest() {
  const response = await apiClient.get<ApiResponse<InstituteAdminDashboardData>>("/api/v1/institute-admin/dashboard");

  return response.data.data;
}
