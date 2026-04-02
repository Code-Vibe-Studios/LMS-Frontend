import { apiClient } from "@/lib/api/client";
import type { ApiResponse } from "@/types/api";
import type { SuperAdminDashboardSummary } from "@/types/dashboard";

export const superAdminDashboardQueryKeys = {
  summary: ["super-admin", "dashboard"] as const,
};

export async function getSuperAdminDashboardRequest() {
  const response = await apiClient.get<ApiResponse<SuperAdminDashboardSummary>>("/api/v1/super-admin/dashboard");

  return response.data.data;
}
