import { apiClient } from "@/lib/api/client";
import type { ApiResponse } from "@/types/api";
import type { UserProfile } from "@/types/auth";
import type { UpdateInstituteAdminProfilePayload } from "@/types/institute-admin";

export const instituteAdminProfileQueryKeys = {
  profile: ["institute-admin", "profile"] as const,
};

export async function getInstituteAdminProfileRequest() {
  const response = await apiClient.get<ApiResponse<UserProfile>>("/api/v1/institute-admin/profile");

  return response.data.data;
}

export async function updateInstituteAdminProfileRequest(payload: UpdateInstituteAdminProfilePayload) {
  const response = await apiClient.put<ApiResponse<UserProfile>>("/api/v1/institute-admin/profile", payload);

  return response.data.data;
}
