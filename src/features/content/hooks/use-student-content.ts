"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { studentContentApi } from "@/features/content/api/content-api";
import type { StudentContentFilters, StudentContentItem, StudentProgressPayload } from "@/features/content/types/content";
import {
  invalidateStudentContentQueries,
  syncStudentContentListCaches,
} from "@/features/content/utils/content-query-state";
import { getApiErrorMessage } from "@/lib/api/axios";
import { queryKeys } from "@/lib/api/queryKeys";

export function useStudentContentListQuery(filters: StudentContentFilters) {
  return useQuery({
    queryKey: queryKeys.studentContentList(filters.batchId, filters),
    queryFn: () => studentContentApi.listStudentContent(filters),
    placeholderData: (previousData) => previousData,
    enabled: Number.isFinite(filters.batchId) && filters.batchId > 0,
    staleTime: 0,
    refetchOnMount: "always",
  });
}

export const useStudentBatchContent = useStudentContentListQuery;

export function useStudentContentDetailQuery(contentId: number) {
  return useQuery({
    queryKey: queryKeys.studentContentDetail(contentId),
    queryFn: () => studentContentApi.getStudentContent(contentId),
    enabled: Number.isFinite(contentId) && contentId > 0,
  });
}

export const useStudentContentDetail = useStudentContentDetailQuery;

export function useStudentContentAccessUrlQuery(contentId: number, enabled = true) {
  return useQuery({
    queryKey: queryKeys.studentContentAccessUrl(contentId),
    queryFn: () => studentContentApi.getStudentContentAccessUrl(contentId),
    enabled: enabled && Number.isFinite(contentId) && contentId > 0,
    staleTime: 45_000,
  });
}

export function useUpdateStudentProgressMutation(contentId: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: StudentProgressPayload) => studentContentApi.updateStudentProgress(contentId, payload),
    onMutate: async (payload) => {
      await Promise.all([
        queryClient.cancelQueries({ queryKey: queryKeys.studentContentDetail(contentId) }),
        queryClient.cancelQueries({ queryKey: queryKeys.studentContentRoot }),
      ]);

      const previousDetail = queryClient.getQueryData<StudentContentItem>(queryKeys.studentContentDetail(contentId));
      if (previousDetail) {
        syncStudentContentListCaches(queryClient, {
          ...previousDetail,
          progressPercent: payload.progressPercent,
          completed: payload.completed ?? payload.progressPercent >= 100,
        });
      }

      return { previousDetail };
    },
    onSuccess: (progress) => {
      queryClient.setQueryData<StudentContentItem | undefined>(queryKeys.studentContentDetail(contentId), (previous) =>
        previous
          ? {
              ...previous,
              progressPercent: progress.progressPercent,
              completed: progress.completed,
            }
          : previous,
      );
      const detail = queryClient.getQueryData<StudentContentItem>(queryKeys.studentContentDetail(contentId));
      if (detail) {
        syncStudentContentListCaches(queryClient, detail);
      }
    },
    onError: (error, _, context) => {
      queryClient.setQueryData(queryKeys.studentContentDetail(contentId), context?.previousDetail);
      invalidateStudentContentQueries(queryClient);
      toast.error(getApiErrorMessage(error, "Unable to update content progress."));
    },
  });
}

export const useStudentContentAccessUrl = useStudentContentAccessUrlQuery;
