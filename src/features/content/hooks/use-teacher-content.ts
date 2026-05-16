"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";

import { teacherContentApi } from "@/features/content/api/content-api";
import type {
  TeacherContentFilters,
  TeacherContentItem,
  TeacherContentReorderPayload,
  TeacherContentStatus,
  TeacherContentUpdatePayload,
  TeacherContentUploadFormValues,
  UploadProgressState,
} from "@/features/content/types/content";
import {
  invalidateStudentContentQueries,
  invalidateTeacherContentQueries as invalidateTeacherContentCaches,
  removeContentFromAllListCaches,
  removeStudentContentFromListCaches,
  syncStudentContentListCaches,
  syncTeacherContentListCaches,
} from "@/features/content/utils/content-query-state";
import { getApiErrorMessage } from "@/lib/api/axios";
import { showEmailAwareSuccessToast } from "@/lib/api/email-notifications";
import { queryKeys } from "@/lib/api/queryKeys";

const initialUploadState: UploadProgressState = {
  phase: "idle",
  progress: 0,
  message: "Ready to upload content.",
};

export function useTeacherContentListQuery(filters: TeacherContentFilters) {
  return useQuery({
    queryKey: queryKeys.teacherContentList(filters),
    queryFn: () => teacherContentApi.listTeacherContent(filters),
    placeholderData: (previousData) => previousData,
    staleTime: 0,
    refetchOnMount: "always",
  });
}

export const useTeacherContentList = useTeacherContentListQuery;

export function useTeacherContentDetailQuery(contentId: number) {
  return useQuery({
    queryKey: queryKeys.teacherContentDetail(contentId),
    queryFn: () => teacherContentApi.getTeacherContent(contentId),
    enabled: Number.isFinite(contentId) && contentId > 0,
  });
}

export const useTeacherContentDetail = useTeacherContentDetailQuery;

export function useUploadInitMutation() {
  return useMutation({
    mutationFn: teacherContentApi.uploadInit,
  });
}

export function useCompleteUploadMutation() {
  return useMutation({
    mutationFn: teacherContentApi.completeUpload,
  });
}

export function useUpdateTeacherContentMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ contentId, payload }: { contentId: number; payload: TeacherContentUpdatePayload }) =>
      teacherContentApi.updateTeacherContent(contentId, payload),
    onSuccess: (content, variables) => {
      const previousDetail = queryClient.getQueryData<TeacherContentItem>(queryKeys.teacherContentDetail(content.id));
      const publishedByThisUpdate =
        variables.payload.status === "PUBLISHED" && content.status === "PUBLISHED" && previousDetail?.status !== "PUBLISHED";

      queryClient.setQueryData(queryKeys.teacherContentDetail(content.id), content);
      syncTeacherContentListCaches(queryClient, content);
      if (content.status === "PUBLISHED") {
        syncStudentContentListCaches(queryClient, content);
      } else {
        removeStudentContentFromListCaches(queryClient, content.id);
      }
      invalidateTeacherContentCaches(queryClient);
      invalidateStudentContentQueries(queryClient);
      showEmailAwareSuccessToast(content, {
        success: "Content details updated.",
        emailSuccess: publishedByThisUpdate
          ? "Content published. Assigned students have been notified by email."
          : "Content details updated.",
        emailFailure: "Content details updated, but email notification could not be sent.",
      });
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Unable to update content details."));
    },
  });
}

function createStatusMutation(
  mutationFn: (contentId: number) => Promise<TeacherContentItem>,
  messages: {
    success: string;
    emailSuccess?: string;
    emailFailure?: string;
  },
  optimisticStatus: TeacherContentStatus,
) {
  return function useStatusMutation() {
    const queryClient = useQueryClient();

    return useMutation({
      mutationFn,
      onMutate: async (contentId) => {
        await Promise.all([
          queryClient.cancelQueries({ queryKey: queryKeys.teacherContentRoot }),
          queryClient.cancelQueries({ queryKey: queryKeys.teacherContentDetail(contentId) }),
        ]);

        const previousDetail = queryClient.getQueryData<TeacherContentItem>(queryKeys.teacherContentDetail(contentId));
        if (previousDetail) {
          syncTeacherContentListCaches(queryClient, {
            ...previousDetail,
            status: optimisticStatus,
          });
        }

        return { previousDetail };
      },
      onSuccess: (content) => {
        queryClient.setQueryData(queryKeys.teacherContentDetail(content.id), content);
        syncTeacherContentListCaches(queryClient, content);
        if (content.status === "PUBLISHED") {
          syncStudentContentListCaches(queryClient, content);
        } else {
          removeStudentContentFromListCaches(queryClient, content.id);
        }
        invalidateTeacherContentCaches(queryClient);
        invalidateStudentContentQueries(queryClient);
        showEmailAwareSuccessToast(content, messages);
      },
      onError: (error, contentId, context) => {
        queryClient.setQueryData(queryKeys.teacherContentDetail(contentId), context?.previousDetail);
        invalidateTeacherContentCaches(queryClient);
        invalidateStudentContentQueries(queryClient);
        toast.error(getApiErrorMessage(error, "Unable to update content status."));
      },
      onSettled: (_, __, contentId) => {
        queryClient.invalidateQueries({ queryKey: queryKeys.teacherContentDetail(contentId) });
        queryClient.invalidateQueries({ queryKey: queryKeys.teacherContentRoot });
        invalidateStudentContentQueries(queryClient);
      },
    });
  };
}

export const usePublishTeacherContentMutation = createStatusMutation(
  teacherContentApi.publishTeacherContent,
  {
    success: "Content published.",
    emailSuccess: "Content published. Assigned students have been notified by email.",
    emailFailure: "Content published, but email notification could not be sent.",
  },
  "PUBLISHED",
);

export const useUnpublishTeacherContentMutation = createStatusMutation(
  teacherContentApi.unpublishTeacherContent,
  {
    success: "Content moved back to draft.",
  },
  "DRAFT",
);

export const useArchiveTeacherContentMutation = createStatusMutation(
  teacherContentApi.archiveTeacherContent,
  {
    success: "Content archived.",
  },
  "ARCHIVED",
);

export function useDeleteTeacherContentMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: teacherContentApi.deleteTeacherContent,
    onMutate: async (contentId) => {
      await Promise.all([
        queryClient.cancelQueries({ queryKey: queryKeys.teacherContentRoot }),
        queryClient.cancelQueries({ queryKey: queryKeys.teacherContentDetail(contentId) }),
      ]);

      const previousDetail = queryClient.getQueryData<TeacherContentItem>(queryKeys.teacherContentDetail(contentId));
      removeContentFromAllListCaches(queryClient, contentId);

      return { previousDetail };
    },
    onSuccess: () => {
      invalidateStudentContentQueries(queryClient);
      toast.success("Content deleted.");
    },
    onError: (error, contentId, context) => {
      if (context?.previousDetail) {
        queryClient.setQueryData(queryKeys.teacherContentDetail(contentId), context.previousDetail);
      }
      invalidateTeacherContentCaches(queryClient);
      invalidateStudentContentQueries(queryClient);
      toast.error(getApiErrorMessage(error, "Unable to delete content."));
    },
    onSettled: (_, __, contentId) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.teacherContentRoot });
      queryClient.removeQueries({ queryKey: queryKeys.teacherContentDetail(contentId) });
      queryClient.removeQueries({ queryKey: queryKeys.studentContentDetail(contentId) });
    },
  });
}

export function useReorderTeacherContentMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: TeacherContentReorderPayload) => teacherContentApi.reorderTeacherContent(payload),
    onSuccess: () => {
      invalidateTeacherContentCaches(queryClient);
      invalidateStudentContentQueries(queryClient);
      toast.success("Content order updated.");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Unable to reorder content."));
    },
  });
}

export function useTeacherContentUploadMutation() {
  const queryClient = useQueryClient();
  const [uploadState, setUploadState] = useState<UploadProgressState>(initialUploadState);

  const mutation = useMutation({
    mutationFn: async (values: TeacherContentUploadFormValues) => {
      setUploadState({
        phase: "initiating",
        progress: 0,
        message: "Preparing secure upload access.",
      });

      const init = await teacherContentApi.uploadInit({
        courseId: Number(values.courseId),
        batchId: Number(values.batchId),
        title: values.title,
        description: values.description,
        contentType: values.contentType,
        fileName: values.file.name,
        fileSizeBytes: values.file.size,
        fileMimeType: values.file.type,
        orderIndex: values.orderIndex,
        status: values.status,
      });

      setUploadState({
        phase: "uploading",
        progress: 0,
        message: "Uploading file directly to secure storage.",
        contentId: init.contentId,
        uploadId: init.uploadId,
      });

      await teacherContentApi.uploadFile(init, values.file, (progress) => {
        setUploadState((previous) => ({
          ...previous,
          phase: "uploading",
          progress,
          message: `Uploading file directly to secure storage (${Math.round(progress)}%).`,
        }));
      });

      setUploadState((previous) => ({
        ...previous,
        phase: "finalizing",
        progress: 100,
        message: "Finalizing upload and saving content details.",
      }));

      if (!init.contentId) {
        throw new Error("Upload initialization succeeded but no content id was returned.");
      }

      const content = await teacherContentApi.completeUpload({
        contentId: init.contentId,
      });

      setUploadState({
        phase: "success",
        progress: 100,
        message: "Upload complete. Your content is ready.",
        contentId: content.id,
        uploadId: init.uploadId,
      });

      return content;
    },
    onSuccess: (content) => {
      queryClient.setQueryData(queryKeys.teacherContentDetail(content.id), content);
      syncTeacherContentListCaches(queryClient, content);
      if (content.status === "PUBLISHED") {
        syncStudentContentListCaches(queryClient, content);
      } else {
        removeStudentContentFromListCaches(queryClient, content.id);
      }
      invalidateTeacherContentCaches(queryClient);
      invalidateStudentContentQueries(queryClient);
      showEmailAwareSuccessToast(content, {
        success: content.status === "PUBLISHED" ? "Content uploaded and published." : "Content uploaded as draft.",
        emailSuccess:
          content.status === "PUBLISHED"
            ? "Content uploaded and published. Assigned students have been notified by email."
            : "Content uploaded as draft.",
        emailFailure: "Content uploaded and published, but email notification could not be sent.",
      });
    },
    onError: (error) => {
      const message = getApiErrorMessage(error, "Unable to upload content.");
      setUploadState((previous) => ({
        ...previous,
        phase: "error",
        errorMessage: message,
        message: "Upload failed. Review the error and retry.",
      }));
      toast.error(message);
    },
  });

  return {
    ...mutation,
    uploadState,
    resetUploadState: () => setUploadState(initialUploadState),
  };
}
