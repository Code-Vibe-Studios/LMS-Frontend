import { apiClient } from "@/lib/api/client";
import type { ApiResponse } from "@/types/api";
import type { UserProfile } from "@/types/auth";
import type { CreateInstituteAdminPayload } from "@/types/institute-admin";

export async function createInstituteAdminRequest(payload: CreateInstituteAdminPayload) {
  const response = await apiClient.post<ApiResponse<UserProfile>>("/api/v1/super-admin/institute-admins", payload);

  return response.data.data;
}
