"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRef, useState } from "react";
import { toast } from "sonner";

import { teacherContentApi } from "@/features/content/api/content-api";
import type {
  TeacherContentFilters,
  TeacherContentItem,
  TeacherContentReorderPayload,
  TeacherContentStatus,
  TeacherContentUpdatePayload,
  TeacherContentUploadFormValues,
  UploadQueueItemState,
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

type TeacherContentUploadMutationResult = {
  uploadedContents: TeacherContentItem[];
  failedItemIds: string[];
};

function buildUploadQueueItemId(file: File) {
  return `${file.name}_${file.size}_${file.lastModified}`;
}

function isUploadAbortError(error: unknown) {
  if (error instanceof DOMException && error.name === "AbortError") {
    return true;
  }

  if (error instanceof Error && error.name === "AbortError") {
    return true;
  }

  return false;
}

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
  const [uploadQueueItems, setUploadQueueItems] = useState<UploadQueueItemState[]>([]);
  const activeAbortControllerRef = useRef<AbortController | null>(null);
  const lastSubmittedValuesRef = useRef<TeacherContentUploadFormValues | null>(null);
  const lastQueueIdMapRef = useRef<Map<string, File>>(new Map());

  const updateQueueItem = (itemId: string, patch: Partial<UploadQueueItemState>) => {
    setUploadQueueItems((previous) =>
      previous.map((item) => (item.id === itemId ? { ...item, ...patch } : item)),
    );
  };

  const setQueueStateForPendingItems = (status: UploadQueueItemState["status"]) => {
    setUploadQueueItems((previous) =>
      previous.map((item) => {
        if (item.status === "success" || item.status === "error") {
          return item;
        }

        return {
          ...item,
          status,
        };
      }),
    );
  };

  const mutation = useMutation<TeacherContentUploadMutationResult, unknown, TeacherContentUploadFormValues>({
    mutationFn: async (values: TeacherContentUploadFormValues) => {
      const files = values.files?.length ? values.files : [values.file];

      if (!files.length) {
        throw new Error("Select at least one file to upload.");
      }

      const queueItems: UploadQueueItemState[] = files.map((file) => ({
        id: buildUploadQueueItemId(file),
        fileName: file.name,
        fileSizeBytes: file.size,
        mimeType: file.type,
        progress: 0,
        status: "queued",
      }));
      const queueFileMap = new Map<string, File>();

      for (const file of files) {
        queueFileMap.set(buildUploadQueueItemId(file), file);
      }

      lastSubmittedValuesRef.current = values;
      lastQueueIdMapRef.current = queueFileMap;
      setUploadQueueItems(queueItems);

      const totalFiles = files.length;
      let completedFiles = 0;
      let failedFiles = 0;
      const uploadedContents: TeacherContentItem[] = [];
      const failedItemIds: string[] = [];
      const abortController = new AbortController();
      activeAbortControllerRef.current = abortController;

      setUploadState({
        phase: "initiating",
        progress: 0,
        message: "Preparing secure upload access.",
        totalFiles,
        completedFiles: 0,
        failedFiles: 0,
      });

      for (const [index, file] of files.entries()) {
        if (abortController.signal.aborted) {
          throw new DOMException("Upload cancelled.", "AbortError");
        }

        const itemId = buildUploadQueueItemId(file);
        updateQueueItem(itemId, {
          status: "uploading",
          progress: 0,
          errorMessage: undefined,
          contentId: undefined,
          uploadId: undefined,
        });
        setUploadState((previous) => ({
          ...previous,
          phase: "initiating",
          message: `Preparing secure upload access (${index + 1}/${totalFiles}).`,
        }));

        try {
          const init = await teacherContentApi.uploadInit({
            courseId: Number(values.courseId),
            batchId: Number(values.batchId),
            title: values.title,
            description: values.description,
            contentType: values.contentType,
            fileName: file.name,
            fileSizeBytes: file.size,
            fileMimeType: file.type,
            orderIndex: values.orderIndex,
            status: values.status,
          });

          updateQueueItem(itemId, {
            uploadId: init.uploadId,
          });

          await teacherContentApi.uploadFile(init, file, {
            signal: abortController.signal,
            retries: 2,
            timeoutMs: 120_000,
            onProgress: (progress) => {
              updateQueueItem(itemId, {
                status: "uploading",
                progress,
              });
              const aggregateProgress = ((completedFiles + Math.max(0, Math.min(progress, 100)) / 100) / totalFiles) * 100;
              setUploadState((previous) => ({
                ...previous,
                phase: "uploading",
                progress: aggregateProgress,
                message: `Uploading files to secure storage (${Math.round(aggregateProgress)}%).`,
              }));
            },
          });

          setUploadState((previous) => ({
            ...previous,
            phase: "finalizing",
            progress: ((completedFiles + 1) / totalFiles) * 100,
            message: `Finalizing uploaded file (${index + 1}/${totalFiles}).`,
            contentId: init.contentId,
            uploadId: init.uploadId,
          }));

          if (!init.contentId) {
            throw new Error("Upload initialization succeeded but no content id was returned.");
          }

          const content = await teacherContentApi.completeUpload({
            contentId: init.contentId,
          });

          completedFiles += 1;
          uploadedContents.push(content);
          updateQueueItem(itemId, {
            status: "success",
            progress: 100,
            contentId: content.id,
            errorMessage: undefined,
          });
          setUploadState((previous) => ({
            ...previous,
            phase: "uploading",
            progress: (completedFiles / totalFiles) * 100,
            message:
              completedFiles < totalFiles
                ? `Uploaded ${completedFiles} of ${totalFiles} files.`
                : "Upload completed successfully.",
            completedFiles,
            failedFiles,
            contentId: content.id,
            uploadId: init.uploadId,
          }));
        } catch (error) {
          if (isUploadAbortError(error) || abortController.signal.aborted) {
            updateQueueItem(itemId, {
              status: "cancelled",
              errorMessage: undefined,
            });
            throw new DOMException("Upload cancelled.", "AbortError");
          }

          failedFiles += 1;
          failedItemIds.push(itemId);
          const itemErrorMessage = getApiErrorMessage(error, "Upload failed for this file.");
          updateQueueItem(itemId, {
            status: "error",
            errorMessage: itemErrorMessage,
          });
          setUploadState((previous) => ({
            ...previous,
            phase: "uploading",
            progress: (completedFiles / totalFiles) * 100,
            message: `Uploaded ${completedFiles} of ${totalFiles} files. ${failedFiles} failed.`,
            completedFiles,
            failedFiles,
          }));
        }
      }

      if (!uploadedContents.length) {
        throw new Error("None of the selected files were uploaded successfully.");
      }

      setUploadState({
        phase: "success",
        progress: 100,
        message:
          failedFiles > 0
            ? `${uploadedContents.length} file(s) uploaded, ${failedFiles} failed.`
            : `${uploadedContents.length} file(s) uploaded successfully.`,
        totalFiles,
        completedFiles,
        failedFiles,
      });

      return {
        uploadedContents,
        failedItemIds,
      };
    },
    onSuccess: (result) => {
      for (const content of result.uploadedContents) {
        queryClient.setQueryData(queryKeys.teacherContentDetail(content.id), content);
        syncTeacherContentListCaches(queryClient, content);
        if (content.status === "PUBLISHED") {
          syncStudentContentListCaches(queryClient, content);
        } else {
          removeStudentContentFromListCaches(queryClient, content.id);
        }
      }
      invalidateTeacherContentCaches(queryClient);
      invalidateStudentContentQueries(queryClient);

      const uploadedCount = result.uploadedContents.length;
      const publishedCount = result.uploadedContents.filter((content) => content.status === "PUBLISHED").length;
      const emailFailedCount = result.uploadedContents.filter(
        (content) => content.status === "PUBLISHED" && content.emailNotification?.emailSent === false,
      ).length;
      const failedCount = result.failedItemIds.length;

      if (uploadedCount === 1 && failedCount === 0) {
        const content = result.uploadedContents[0];
        showEmailAwareSuccessToast(content, {
          success: content.status === "PUBLISHED" ? "Content uploaded and published." : "Content uploaded as draft.",
          emailSuccess:
            content.status === "PUBLISHED"
              ? "Content uploaded and published. Assigned students have been notified by email."
              : "Content uploaded as draft.",
          emailFailure: "Content uploaded and published, but email notification could not be sent.",
        });
      } else if (failedCount > 0) {
        toast.warning(
          `${uploadedCount} file(s) uploaded successfully, ${failedCount} failed. Review queue errors and retry failed uploads.`,
        );
      } else if (publishedCount > 0 && emailFailedCount > 0) {
        toast.warning(
          `${uploadedCount} file(s) uploaded, but ${emailFailedCount} email notification(s) could not be sent.`,
        );
      } else if (publishedCount > 0) {
        toast.success(`${uploadedCount} file(s) uploaded and published. Assigned students have been notified by email.`);
      } else {
        toast.success(`${uploadedCount} file(s) uploaded as draft.`);
      }
    },
    onError: (error) => {
      if (isUploadAbortError(error)) {
        setQueueStateForPendingItems("cancelled");
        setUploadState((previous) => ({
          ...previous,
          phase: "cancelled",
          message: "Upload cancelled.",
        }));
        toast.message("Upload cancelled.");
        activeAbortControllerRef.current = null;
        return;
      }

      const message = getApiErrorMessage(error, "Unable to upload content.");
      setUploadState((previous) => ({
        ...previous,
        phase: "error",
        errorMessage: message,
        message: "Upload failed. Review the error and retry.",
      }));
      toast.error(message);
    },
    onSettled: () => {
      activeAbortControllerRef.current = null;
    },
  });

  const retryFailedUploads = async (itemId?: string) => {
    const submittedValues = lastSubmittedValuesRef.current;

    if (!submittedValues) {
      return;
    }

    const failedQueueItems = uploadQueueItems.filter(
      (item) => item.status === "error" && (!itemId || item.id === itemId),
    );

    if (!failedQueueItems.length) {
      return;
    }

    const retryFiles = failedQueueItems
      .map((item) => lastQueueIdMapRef.current.get(item.id))
      .filter((file): file is File => file instanceof File);

    if (!retryFiles.length) {
      return;
    }

    await mutation.mutateAsync({
      ...submittedValues,
      file: retryFiles[0],
      files: retryFiles,
    });
  };

  return {
    ...mutation,
    uploadState,
    uploadQueueItems,
    isQueueUploading: mutation.isPending,
    cancelUpload: () => {
      activeAbortControllerRef.current?.abort();
    },
    retryFailedUploads,
    retryQueueItem: (itemId: string) => retryFailedUploads(itemId),
    removeQueueItem: (itemId: string) => {
      setUploadQueueItems((previous) => previous.filter((item) => item.id !== itemId));
      lastQueueIdMapRef.current.delete(itemId);
    },
    resetUploadState: () => {
      setUploadState(initialUploadState);
      setUploadQueueItems([]);
      lastSubmittedValuesRef.current = null;
      lastQueueIdMapRef.current = new Map();
    },
  };
}
