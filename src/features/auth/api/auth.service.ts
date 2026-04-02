import { apiClient } from "@/lib/api/client";
import type { ApiResponse } from "@/types/api";
import type { AuthMeResponseData, LoginPayload, LoginResponseData } from "@/types/auth";

export const authQueryKeys = {
  me: ["auth", "me"] as const,
};

export async function loginRequest(payload: LoginPayload) {
  const response = await apiClient.post<ApiResponse<LoginResponseData>>("/api/v1/auth/login", payload);

  return response.data.data;
}

export async function getCurrentUserRequest() {
  const response = await apiClient.get<ApiResponse<AuthMeResponseData>>("/api/v1/auth/me");

  return response.data.data.user;
}
