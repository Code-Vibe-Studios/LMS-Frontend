import { apiClient } from "@/lib/api/client";
import type { ApiResponse, PaginatedResponse } from "@/types/api";
import type {
  CreateInstitutePayload,
  Institute,
  InstituteListItem,
  InstituteListParams,
  UpdateInstituteStatusPayload,
} from "@/types/institute";

export const instituteQueryKeys = {
  all: ["super-admin", "institutes"] as const,
  list: (params: InstituteListParams) => [...instituteQueryKeys.all, "list", params] as const,
  detail: (id: number) => [...instituteQueryKeys.all, "detail", id] as const,
  options: ["super-admin", "institutes", "options"] as const,
};

export async function getInstitutesRequest(params: InstituteListParams) {
  const response = await apiClient.get<ApiResponse<PaginatedResponse<InstituteListItem>>>(
    "/api/v1/super-admin/institutes",
    {
      params: {
        page: params.page,
        size: params.size,
        ...(params.search ? { search: params.search } : {}),
        ...(params.status ? { status: params.status } : {}),
      },
    },
  );

  return response.data.data;
}

export async function getInstituteByIdRequest(id: number) {
  const response = await apiClient.get<ApiResponse<Institute>>(`/api/v1/super-admin/institutes/${id}`);

  return response.data.data;
}

export async function createInstituteRequest(payload: CreateInstitutePayload) {
  const response = await apiClient.post<ApiResponse<Institute>>("/api/v1/super-admin/institutes", payload);

  return response.data.data;
}

interface UpdateInstituteStatusArgs {
  id: number;
  payload: UpdateInstituteStatusPayload;
}

export async function updateInstituteStatusRequest({ id, payload }: UpdateInstituteStatusArgs) {
  const response = await apiClient.patch<ApiResponse<Institute>>(
    `/api/v1/super-admin/institutes/${id}/status`,
    payload,
  );

  return response.data.data;
}

export async function getInstituteOptionsRequest() {
  const response = await getInstitutesRequest({
    page: 0,
    size: 100,
  });

  return response.content;
}
