"use client";

import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { startTransition, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Eye, FilePenLine } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { ConfirmActionDialog } from "@/features/content/components/confirm-action-dialog";
import { ContentPreviewCard } from "@/features/content/components/content-preview-card";
import { ContentStatusBadge } from "@/features/content/components/content-status-badge";
import { ContentTypeIcon } from "@/features/content/components/content-type-icon";
import { editContentSchema } from "@/features/content/schemas/content-schemas";
import {
  useArchiveTeacherContentMutation,
  useDeleteTeacherContentMutation,
  useTeacherContentDetailQuery,
  useUpdateTeacherContentMutation,
} from "@/features/content/hooks/use-teacher-content";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { FormField } from "@/components/forms/form-field";
import { InlineError } from "@/components/ui/inline-error";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/ui/page-header";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { APP_ROUTES } from "@/lib/constants/routes";
import { formatDuration, formatFileSize } from "@/features/content/utils/content-format";

type EditContentInput = z.input<typeof editContentSchema>;
type EditContentOutput = z.output<typeof editContentSchema>;

export function TeacherContentDetailPage({
  contentId,
  mode,
  debugMode = false,
}: {
  contentId: number;
  mode: "view" | "edit";
  debugMode?: boolean;
}) {
  const router = useRouter();
  const contentQuery = useTeacherContentDetailQuery(contentId);
  const updateMutation = useUpdateTeacherContentMutation();
  const archiveMutation = useArchiveTeacherContentMutation();
  const deleteMutation = useDeleteTeacherContentMutation();
  const [pendingAction, setPendingAction] = useState<"archive" | "delete" | null>(null);

  const form = useForm<EditContentInput, undefined, EditContentOutput>({
    resolver: zodResolver(editContentSchema),
    mode: "onChange",
    defaultValues: {
      title: "",
      description: "",
      orderIndex: 0,
      status: "DRAFT",
    },
  });

  useEffect(() => {
    if (!contentQuery.data) {
      return;
    }

    form.reset({
      title: contentQuery.data.title,
      description: contentQuery.data.description,
      orderIndex: contentQuery.data.orderIndex,
      status: contentQuery.data.status,
    });
  }, [contentQuery.data, form]);

  const content = contentQuery.data;

  const handleConfirmAction = async () => {
    if (!content) {
      return;
    }

    if (pendingAction === "archive") {
      await archiveMutation.mutateAsync(content.id);
      setPendingAction(null);
      return;
    }

    await deleteMutation.mutateAsync(content.id);
    startTransition(() => {
      router.push(APP_ROUTES.teacherContent);
    });
  };

  if (contentQuery.isLoading && !content) {
    return (
      <div className="space-y-6">
        <div className="h-32 animate-pulse rounded-[32px] bg-ink-50" />
        <div className="h-[520px] animate-pulse rounded-[32px] bg-ink-50" />
      </div>
    );
  }

  if (contentQuery.isError || !content) {
    return (
      <Card className="space-y-4">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-ocean-600">Teacher content</p>
        <h1 className="font-display text-4xl text-ink-900">Content unavailable</h1>
        <InlineError message="We couldn't load this content item. It may no longer exist or access may have changed." />
        <Link
          className="inline-flex items-center gap-2 rounded-full bg-ink-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-ink-700"
          href={APP_ROUTES.teacherContent}
        >
          <ArrowLeft className="size-4" />
          Back to content library
        </Link>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        action={
          <div className="flex flex-wrap gap-3">
            <Link href={APP_ROUTES.teacherContent}>
              <Button type="button" variant="outline">
                <ArrowLeft className="size-4" />
                Back to library
              </Button>
            </Link>
            {mode === "view" ? (
              <Link href={APP_ROUTES.teacherContentEdit(content.id)}>
                <Button type="button" variant="secondary">
                  <FilePenLine className="size-4" />
                  Edit details
                </Button>
              </Link>
            ) : (
              <Link href={APP_ROUTES.teacherContentDetail(content.id)}>
                <Button type="button" variant="secondary">
                  <Eye className="size-4" />
                  View details
                </Button>
              </Link>
            )}
          </div>
        }
        description="Review content details, inspect the preview, and manage publication state without exposing storage details."
        eyebrow="Teacher workspace"
        title={mode === "edit" ? "Edit content" : "Content details"}
      />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.4fr)_420px]">
        <ContentPreviewCard content={content} debugMode={debugMode} />

        <div className="space-y-6">
          <Card className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-ocean-600">Metadata</p>
                <h2 className="mt-2 text-2xl font-semibold text-ink-900">{content.title}</h2>
              </div>
              <ContentStatusBadge status={content.status} />
            </div>

            <div className="grid gap-4 text-sm text-ink-500 sm:grid-cols-2">
              <Meta label="Type">
                <ContentTypeIcon type={content.type} />
              </Meta>
              <Meta label="Course">{content.course.title}</Meta>
              <Meta label="Batch">{content.batch.name}</Meta>
              <Meta label="Order">{String(content.orderIndex)}</Meta>
              <Meta label="File name">{content.fileName}</Meta>
              <Meta label="File size">{formatFileSize(content.fileSizeBytes)}</Meta>
              <Meta label="Duration">{formatDuration(content.durationSeconds)}</Meta>
              <Meta label="Upload state">{content.uploadState ?? "Ready"}</Meta>
            </div>
          </Card>

          {mode === "edit" ? (
            <Card>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-ocean-600">Editable fields</p>
              <form
                className="mt-5 space-y-4"
                onSubmit={form.handleSubmit(async (values) => {
                  await updateMutation.mutateAsync({
                    contentId: content.id,
                    payload: values,
                  });
                  startTransition(() => {
                    router.push(APP_ROUTES.teacherContentDetail(content.id));
                  });
                })}
              >
                <FormField label="Title" required error={form.formState.errors.title?.message}>
                  <Input {...form.register("title")} />
                </FormField>
                <FormField label="Description" required error={form.formState.errors.description?.message}>
                  <Textarea {...form.register("description")} />
                </FormField>
                <div className="grid gap-4 sm:grid-cols-2">
                  <FormField label="Order index" required error={form.formState.errors.orderIndex?.message}>
                    <Input min={0} type="number" {...form.register("orderIndex", { valueAsNumber: true })} />
                  </FormField>
                  <FormField
                    label="Status"
                    required
                    description="Assigned users will be notified by email when content is published."
                    error={form.formState.errors.status?.message}
                  >
                    <Select {...form.register("status")}>
                      <option value="DRAFT">Draft</option>
                      <option value="PUBLISHED">Published</option>
                      <option value="ARCHIVED">Archived</option>
                    </Select>
                  </FormField>
                </div>
                <div className="flex flex-wrap gap-3">
                  <Button
                    disabled={!form.formState.isValid}
                    isLoading={updateMutation.isPending}
                    size="lg"
                    type="submit"
                  >
                    Save changes
                  </Button>
                  <Button type="button" variant="outline" onClick={() => router.push(APP_ROUTES.teacherContentDetail(content.id))}>
                    Cancel
                  </Button>
                </div>
              </form>
            </Card>
          ) : null}

          <Card className="space-y-4">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-ocean-600">Danger zone</p>
            <p className="text-sm leading-6 text-ink-500">
              Archive removes the item from the active workflow. Delete removes it from the teacher content library.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button
                disabled={content.status === "ARCHIVED"}
                isLoading={archiveMutation.isPending}
                type="button"
                variant="outline"
                onClick={() => setPendingAction("archive")}
              >
                Archive content
              </Button>
              <Button
                isLoading={deleteMutation.isPending}
                type="button"
                variant="danger"
                onClick={() => setPendingAction("delete")}
              >
                Delete content
              </Button>
            </div>
          </Card>
        </div>
      </div>

      <ConfirmActionDialog
        confirmLabel={pendingAction === "delete" ? "Delete content" : "Archive content"}
        description={
          pendingAction === "delete"
            ? "The content record will be removed from the teacher workspace."
            : "Archived content is removed from the active teaching workflow."
        }
        isLoading={archiveMutation.isPending || deleteMutation.isPending}
        open={Boolean(pendingAction)}
        title={pendingAction === "delete" ? "Delete this content item?" : "Archive this content item?"}
        onClose={() => setPendingAction(null)}
        onConfirm={handleConfirmAction}
      />
    </div>
  );
}

function Meta({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ink-400">{label}</p>
      <div className="mt-2 font-medium text-ink-900">{children}</div>
    </div>
  );
}
