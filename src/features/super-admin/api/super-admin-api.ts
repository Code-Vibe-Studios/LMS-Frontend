"use client";

import { apiClient } from "@/lib/api/client";
import { API_ENDPOINTS } from "@/lib/api/endpoints";
import { withEmailNotificationStatus } from "@/lib/api/email-notifications";
import { buildListParams, normalizeEntity, normalizePaginatedResponse } from "@/lib/api/helpers";
import type { PaginatedResponse } from "@/types/api";
import type {
  CreateInstituteAdminPayload,
  CreateInstitutePayload,
  Institute,
  InstituteListFilters,
  InstituteListItem,
  SuperAdminDashboardSummary,
  SuperAdminUserSummary,
  UpdateInstituteStatusPayload,
} from "@/features/super-admin/types/super-admin";

export const superAdminApi = {
  async getDashboardSummary() {
    const response = await apiClient.get(API_ENDPOINTS.superAdmin.dashboard);
    const data = normalizeEntity<Record<string, unknown>>(response.data);

    return {
      metrics: [
        { label: "Institutes", value: Number(data.totalInstitutes ?? 0), trend: "Platform tenants" },
        { label: "Active institutes", value: Number(data.activeInstitutes ?? 0), trend: "Currently operating" },
        { label: "Inactive institutes", value: Number(data.inactiveInstitutes ?? 0), trend: "Needs attention" },
        { label: "Institute admins", value: Number(data.totalInstituteAdmins ?? 0), trend: "Admin coverage" },
      ],
    } satisfies SuperAdminDashboardSummary;
  },
  async listInstitutes(filters: InstituteListFilters = {}) {
    const response = await apiClient.get(API_ENDPOINTS.superAdmin.institutes.root, {
      params: buildListParams({
        page: filters.page ?? 0,
        size: filters.size ?? 10,
        search: filters.search,
        status: filters.status,
      }),
    });

    return normalizePaginatedResponse<InstituteListItem>(response.data);
  },
  async getInstitute(instituteId: number) {
    const response = await apiClient.get(API_ENDPOINTS.superAdmin.institutes.detail(instituteId));
    return normalizeEntity<Institute>(response.data);
  },
  async createInstitute(payload: CreateInstitutePayload) {
    const response = await apiClient.post(API_ENDPOINTS.superAdmin.institutes.root, payload);
    return normalizeEntity<Institute>(response.data);
  },
  async updateInstituteStatus(instituteId: number, payload: UpdateInstituteStatusPayload) {
    const response = await apiClient.patch(API_ENDPOINTS.superAdmin.institutes.status(instituteId), payload);
    return normalizeEntity<Institute>(response.data);
  },
  async createInstituteAdmin(payload: CreateInstituteAdminPayload) {
    const response = await apiClient.post(API_ENDPOINTS.superAdmin.instituteAdmins.root, payload);
    return withEmailNotificationStatus(normalizeEntity<SuperAdminUserSummary>(response.data), response.data);
  },
  async listInstituteOptions() {
    const response: PaginatedResponse<InstituteListItem> = await superAdminApi.listInstitutes({
      page: 0,
      size: 100,
    });

    return response.items;
  },
};
