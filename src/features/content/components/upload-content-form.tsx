"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { FormField } from "@/components/forms/form-field";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { ContentTypeIcon } from "@/features/content/components/content-type-icon";
import { R2UploadQueue } from "@/features/content/components/r2-upload-queue";
import { uploadContentSchema } from "@/features/content/schemas/content-schemas";
import type { TeacherAssignmentSnapshot, UploadQueueItemState } from "@/features/content/types/content";
import {
  getContentTypeMaxSizeLabel,
  getContentTypeValidationMessage,
  inferContentTypeFromAsset,
} from "@/features/content/utils/content-file";
import { formatDuration, formatFileSize } from "@/features/content/utils/content-format";

type UploadContentInput = z.input<typeof uploadContentSchema>;
type UploadContentOutput = z.output<typeof uploadContentSchema>;
type UploadContentSubmission = UploadContentOutput & {
  files?: File[];
};

const defaultValues: UploadContentInput = {
  courseId: "",
  batchId: "",
  title: "",
  description: "",
  file: undefined as unknown as File,
  orderIndex: 0,
  status: "DRAFT",
};

export function UploadContentForm({
  assignments,
  isSubmitting,
  uploadQueueItems,
  isQueueUploading,
  onCancelQueueUpload,
  onRetryQueueItem,
  onRemoveQueueItem,
  onSubmit,
}: {
  assignments: TeacherAssignmentSnapshot;
  isSubmitting?: boolean;
  uploadQueueItems?: UploadQueueItemState[];
  isQueueUploading?: boolean;
  onCancelQueueUpload?: () => void;
  onRetryQueueItem?: (itemId: string) => void;
  onRemoveQueueItem?: (itemId: string) => void;
  onSubmit: (values: UploadContentSubmission) => Promise<void>;
}) {
  const form = useForm<UploadContentInput, undefined, UploadContentOutput>({
    resolver: zodResolver(uploadContentSchema),
    defaultValues,
    mode: "onChange",
  });
  const selectedCourseId = form.watch("courseId");
  const selectedFile = form.watch("file");
  const selectedUploadFile = typeof File !== "undefined" && selectedFile instanceof File ? selectedFile : null;
  const batchOptions = assignments.batches.filter((batch) =>
    selectedCourseId ? String(batch.course.id) === selectedCourseId : true,
  );
  const detectedContentType =
    selectedUploadFile
      ? inferContentTypeFromAsset({
          mimeType: selectedUploadFile.type,
          fileName: selectedUploadFile.name,
        })
      : null;
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [videoDuration, setVideoDuration] = useState<number | null>(null);
  const [queuedFiles, setQueuedFiles] = useState<File[]>([]);

  const activeQueueItems =
    uploadQueueItems && uploadQueueItems.length > 0
      ? uploadQueueItems
      : queuedFiles.map((file) => ({
          id: `${file.name}_${file.size}_${file.lastModified}`,
          fileName: file.name,
          fileSizeBytes: file.size,
          mimeType: file.type,
          status: "queued" as const,
          progress: 0,
        }));

  useEffect(() => {
    const selectedBatchId = form.getValues("batchId");

    if (!selectedBatchId) {
      return;
    }

    const batchStillAvailable = batchOptions.some((batch) => String(batch.id) === selectedBatchId);

    if (!batchStillAvailable) {
      form.setValue("batchId", "");
    }
  }, [batchOptions, form, selectedCourseId]);

  useEffect(() => {
    setVideoDuration(null);

    if (!selectedUploadFile || typeof URL === "undefined") {
      setPreviewUrl(null);
      return;
    }

    const nextContentType = inferContentTypeFromAsset({
      mimeType: selectedUploadFile.type,
      fileName: selectedUploadFile.name,
    });

    if (nextContentType !== "VIDEO" && nextContentType !== "IMAGE") {
      setPreviewUrl(null);
      return;
    }

    const objectUrl = URL.createObjectURL(selectedUploadFile);
    setPreviewUrl(objectUrl);

    if (nextContentType !== "VIDEO" || typeof document === "undefined") {
      return () => {
        URL.revokeObjectURL(objectUrl);
      };
    }

    const media = document.createElement("video");
    media.preload = "metadata";
    media.src = objectUrl;

    const handleLoadedMetadata = () => {
      if (Number.isFinite(media.duration) && media.duration > 0) {
        setVideoDuration(media.duration);
      }
    };
    const handleError = () => {
      setVideoDuration(null);
    };

    media.addEventListener("loadedmetadata", handleLoadedMetadata);
    media.addEventListener("error", handleError);

    return () => {
      media.removeEventListener("loadedmetadata", handleLoadedMetadata);
      media.removeEventListener("error", handleError);
      media.src = "";
      URL.revokeObjectURL(objectUrl);
    };
  }, [selectedUploadFile]);

  const submitWithStatus = (status: UploadContentOutput["status"]) =>
    form.handleSubmit(async (values) => {
      try {
        await onSubmit({
          ...values,
          files: queuedFiles,
          status,
        });
      } catch {
        return;
      }
    });

  return (
    <Card>
      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-ocean-600">Direct upload</p>
      <h2 className="mt-3 font-display text-3xl text-ink-900">Add protected learning content</h2>
      <p className="mt-2 text-sm leading-6 text-ink-500">
        Files are uploaded securely and linked to the selected course and batch. Assigned users will be notified by email after publishing.
      </p>

      <form className="mt-6 space-y-4" onSubmit={(event) => event.preventDefault()}>
        <div className="grid gap-4 md:grid-cols-2">
          <FormField label="Course" required error={form.formState.errors.courseId?.message}>
            <Select {...form.register("courseId")}>
              <option value="">Select a course</option>
              {assignments.courses.map((course) => (
                <option key={course.id} value={course.id}>
                  {course.title}
                </option>
              ))}
            </Select>
          </FormField>
          <FormField label="Batch" required error={form.formState.errors.batchId?.message}>
            <Select {...form.register("batchId")}>
              <option value="">Select a batch</option>
              {batchOptions.map((batch) => (
                <option key={batch.id} value={batch.id}>
                  {batch.name}
                </option>
              ))}
            </Select>
          </FormField>
        </div>

        <FormField label="Title" required error={form.formState.errors.title?.message}>
          <Input placeholder="Week 3 revision pack" {...form.register("title")} />
        </FormField>

        <FormField label="Description" required error={form.formState.errors.description?.message}>
          <Textarea placeholder="Explain what the content covers and when students should use it." {...form.register("description")} />
        </FormField>

        <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_180px]">
          <FormField label="Files" required error={form.formState.errors.file?.message}>
            <R2UploadQueue
              disabled={Boolean(isSubmitting)}
              isUploading={isQueueUploading}
              items={activeQueueItems}
              onAddFiles={(files) => {
                const existingKeys = new Set(
                  queuedFiles.map((item) => `${item.name}_${item.size}_${item.lastModified}`),
                );
                const nextFiles = [
                  ...queuedFiles,
                  ...files.filter((file) => !existingKeys.has(`${file.name}_${file.size}_${file.lastModified}`)),
                ];
                setQueuedFiles(nextFiles);
                form.setValue("file", nextFiles[0] as UploadContentInput["file"], {
                  shouldDirty: true,
                  shouldTouch: true,
                  shouldValidate: true,
                });
              }}
              onCancelUpload={onCancelQueueUpload}
              onRemoveItem={(itemId) => {
                if (uploadQueueItems && uploadQueueItems.length > 0 && onRemoveQueueItem) {
                  onRemoveQueueItem(itemId);
                }
                const nextFiles = queuedFiles.filter(
                  (file) => `${file.name}_${file.size}_${file.lastModified}` !== itemId,
                );
                setQueuedFiles(nextFiles);
                form.setValue("file", (nextFiles[0] ?? undefined) as UploadContentInput["file"], {
                  shouldDirty: true,
                  shouldTouch: true,
                  shouldValidate: true,
                });
              }}
              onRetryItem={onRetryQueueItem}
            />
          </FormField>
          <FormField label="Order index" required error={form.formState.errors.orderIndex?.message}>
            <Input min={0} step={1} type="number" {...form.register("orderIndex", { valueAsNumber: true })} />
          </FormField>
        </div>

        {selectedUploadFile && detectedContentType ? (
          <div className="rounded-[28px] border border-ink-100 bg-white/70 p-5">
            <div className="flex flex-wrap items-start gap-4">
              <div className="min-w-0 flex-1 space-y-3">
                <div className="flex flex-wrap items-center gap-3">
                  <ContentTypeIcon type={detectedContentType} />
                  <p className="truncate text-sm font-medium text-ink-900">{selectedUploadFile.name}</p>
                </div>
                <div className="grid gap-3 text-sm text-ink-500 sm:grid-cols-3">
                  <PreviewMeta label="Size" value={formatFileSize(selectedUploadFile.size)} />
                  <PreviewMeta label="File type" value={selectedUploadFile.type || "Unknown"} />
                  <PreviewMeta label="Limit" value={getContentTypeMaxSizeLabel(detectedContentType)} />
                </div>
                <p className="text-sm leading-6 text-ink-500">{getContentTypeValidationMessage(detectedContentType)}</p>
                {detectedContentType === "VIDEO" ? (
                  <p className="text-sm font-medium text-ink-900">
                    {videoDuration ? `Duration: ${formatDuration(Math.round(videoDuration))}` : "Duration will appear when file details load."}
                  </p>
                ) : null}
              </div>

              {detectedContentType === "IMAGE" && previewUrl ? (
                <img
                  alt={selectedUploadFile.name}
                  className="h-32 w-32 rounded-[24px] border border-ink-100 object-cover"
                  src={previewUrl}
                />
              ) : null}
            </div>
          </div>
        ) : null}

        <div className="flex flex-col gap-3 pt-2 sm:flex-row">
          <Button
            className="flex-1"
            disabled={!form.formState.isValid || isSubmitting}
            isLoading={isSubmitting}
            size="lg"
            type="button"
            onClick={() => void submitWithStatus("DRAFT")()}
          >
            Save as draft
          </Button>
          <Button
            className="flex-1"
            disabled={!form.formState.isValid || isSubmitting}
            isLoading={isSubmitting}
            size="lg"
            type="button"
            variant="secondary"
            onClick={() => void submitWithStatus("PUBLISHED")()}
          >
            Upload and publish
          </Button>
        </div>
      </form>
    </Card>
  );
}

function PreviewMeta({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ink-400">{label}</p>
      <p className="mt-2 font-medium text-ink-900">{value}</p>
    </div>
  );
}
