"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { superAdminApi } from "@/features/super-admin/api/super-admin-api";
import type {
  CreateInstituteAdminPayload,
  CreateInstitutePayload,
  InstituteListFilters,
  UpdateInstituteStatusPayload,
} from "@/features/super-admin/types/super-admin";
import { queryKeys } from "@/lib/api/query-keys";

export function useSuperAdminDashboardQuery() {
  return useQuery({
    queryKey: queryKeys.superAdminSummary,
    queryFn: superAdminApi.getDashboardSummary,
  });
}

export function useInstitutesQuery(filters: InstituteListFilters = {}) {
  return useQuery({
    queryKey: queryKeys.superAdminInstituteList(filters),
    queryFn: () => superAdminApi.listInstitutes(filters),
  });
}

export function useInstituteQuery(instituteId: number, enabled = true) {
  return useQuery({
    queryKey: queryKeys.superAdminInstituteDetail(instituteId),
    queryFn: () => superAdminApi.getInstitute(instituteId),
    enabled: enabled && instituteId > 0,
  });
}

export function useInstituteOptionsQuery() {
  return useQuery({
    queryKey: queryKeys.superAdminInstituteOptions,
    queryFn: superAdminApi.listInstituteOptions,
  });
}

export function useCreateInstituteMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateInstitutePayload) => superAdminApi.createInstitute(payload),
    onSuccess: () => {
      void Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.superAdminSummary }),
        queryClient.invalidateQueries({ queryKey: queryKeys.superAdminInstitutesRoot }),
        queryClient.invalidateQueries({ queryKey: queryKeys.superAdminInstituteOptions }),
      ]);
    },
  });
}

export function useUpdateInstituteStatusMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ instituteId, payload }: { instituteId: number; payload: UpdateInstituteStatusPayload }) =>
      superAdminApi.updateInstituteStatus(instituteId, payload),
    onSuccess: (_, variables) => {
      void Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.superAdminSummary }),
        queryClient.invalidateQueries({ queryKey: queryKeys.superAdminInstitutesRoot }),
        queryClient.invalidateQueries({ queryKey: queryKeys.superAdminInstituteDetail(variables.instituteId) }),
        queryClient.invalidateQueries({ queryKey: queryKeys.superAdminInstituteOptions }),
      ]);
    },
  });
}

export function useCreateInstituteAdminMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateInstituteAdminPayload) => superAdminApi.createInstituteAdmin(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.superAdminSummary });
    },
  });
}
