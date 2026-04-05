"use client";

import Link from "next/link";
import { useDeferredValue, useEffect, useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { useRouter } from "next/navigation";

import { ContentFilters } from "@/features/content/components/content-filters";
import { ConfirmActionDialog } from "@/features/content/components/confirm-action-dialog";
import { ContentTable } from "@/features/content/components/content-table";
import { useTeacherAssignmentsQuery } from "@/features/content/hooks/use-content-selectors";
import {
  useArchiveTeacherContentMutation,
  useDeleteTeacherContentMutation,
  usePublishTeacherContentMutation,
  useTeacherContentList,
  useUnpublishTeacherContentMutation,
} from "@/features/content/hooks/use-teacher-content";
import type { ContentType, TeacherContentItem, TeacherContentStatus } from "@/features/content/types/content";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { InlineError } from "@/components/ui/inline-error";
import { PageHeader } from "@/components/ui/page-header";
import { APP_ROUTES } from "@/lib/constants/routes";

export function TeacherContentListPage() {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<TeacherContentStatus | "ALL">("ALL");
  const [courseId, setCourseId] = useState("");
  const [batchId, setBatchId] = useState("");
  const [contentType, setContentType] = useState<ContentType | "ALL">("ALL");
  const [page, setPage] = useState(1);
  const [pendingAction, setPendingAction] = useState<{
    type: "archive" | "delete";
    content: TeacherContentItem;
  } | null>(null);
  const deferredSearch = useDeferredValue(search);

  useEffect(() => {
    setPage(1);
  }, [batchId, contentType, courseId, deferredSearch, status]);

  const assignmentsQuery = useTeacherAssignmentsQuery();
  const batches = (assignmentsQuery.data?.batches ?? []).filter((candidate) =>
    courseId ? String(candidate.course.id) === courseId : true,
  );
  const courseOptions = (assignmentsQuery.data?.courses ?? []).map((course) => ({
    value: String(course.id),
    label: course.title,
    description: course.category,
  }));
  const batchOptions = batches.map((batch) => ({
    value: String(batch.id),
    label: batch.name,
    description: batch.course.title,
  }));

  useEffect(() => {
    if (!batchId) {
      return;
    }

    const batchStillAvailable = batches.some((candidate) => String(candidate.id) === batchId);

    if (!batchStillAvailable) {
      setBatchId("");
    }
  }, [batchId, batches]);

  const listQuery = useTeacherContentList({
    page,
    pageSize: 10,
    search: deferredSearch.trim() || undefined,
    status,
    courseId: courseId || undefined,
    batchId: batchId || undefined,
    contentType,
  });
  const publishMutation = usePublishTeacherContentMutation();
  const unpublishMutation = useUnpublishTeacherContentMutation();
  const archiveMutation = useArchiveTeacherContentMutation();
  const deleteMutation = useDeleteTeacherContentMutation();
  const visibleRows = useMemo(
    () =>
      (listQuery.data?.items ?? []).filter((content) => contentType === "ALL" || content.type === contentType),
    [contentType, listQuery.data?.items],
  );

  const handleConfirmAction = async () => {
    if (!pendingAction) {
      return;
    }

    if (pendingAction.type === "archive") {
      await archiveMutation.mutateAsync(pendingAction.content.id);
    } else {
      await deleteMutation.mutateAsync(pendingAction.content.id);
    }

    setPendingAction(null);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        action={
          <Link href={APP_ROUTES.teacherContentUpload}>
            <Button type="button">
              <Plus className="size-4" />
              Upload content
            </Button>
          </Link>
        }
        description="Organize protected video, image, and document assets for your assigned batches, with publish controls and direct-to-storage uploads."
        eyebrow="Teacher workspace"
        title="Content library"
      />

      {assignmentsQuery.isError ? <InlineError message="Unable to load your teaching assignments right now." /> : null}
      {listQuery.isError ? <InlineError message="Unable to load teacher content right now." /> : null}

      {!assignmentsQuery.isLoading && !(assignmentsQuery.data?.batches.length ?? 0) ? (
        <Card>
          <EmptyState
            title="No assigned batches yet"
            description="Content uploads become available once your account is attached to at least one batch."
          />
        </Card>
      ) : (
        <>
          <ContentFilters
            batchId={batchId}
            batchOptions={batchOptions}
            contentType={contentType}
            courseId={courseId}
            courseOptions={courseOptions}
            search={search}
            status={status}
            onBatchChange={setBatchId}
            onContentTypeChange={setContentType}
            onCourseChange={setCourseId}
            onSearchChange={setSearch}
            onStatusChange={setStatus}
          />

          <ContentTable
            actionState={{
              publishingId: publishMutation.isPending ? publishMutation.variables : null,
              unpublishingId: unpublishMutation.isPending ? unpublishMutation.variables : null,
              archivingId: archiveMutation.isPending ? archiveMutation.variables : null,
              deletingId: deleteMutation.isPending ? deleteMutation.variables : null,
            }}
            emptyDescription={
              search || courseId || batchId || status !== "ALL" || contentType !== "ALL"
                ? "Try clearing one or more filters to see more teacher content."
                : "Uploaded drafts and published items will appear here as soon as the backend completes the content workflow."
            }
            emptyTitle={
              search || courseId || batchId || status !== "ALL" || contentType !== "ALL"
                ? "No content matched these filters"
                : "No content uploaded yet"
            }
            isLoading={listQuery.isLoading}
            page={listQuery.data?.meta.page ?? page}
            rows={visibleRows}
            totalItems={contentType === "ALL" ? listQuery.data?.meta.total ?? 0 : visibleRows.length}
            totalPages={contentType === "ALL" ? listQuery.data?.meta.totalPages ?? 1 : 1}
            onArchive={(content) => setPendingAction({ type: "archive", content })}
            onDelete={(content) => setPendingAction({ type: "delete", content })}
            onEdit={(content) => router.push(APP_ROUTES.teacherContentEdit(content.id))}
            onPageChange={setPage}
            onPublish={(content) => publishMutation.mutate(content.id)}
            onUnpublish={(content) => unpublishMutation.mutate(content.id)}
            onView={(content) => router.push(APP_ROUTES.teacherContentDetail(content.id))}
          />
        </>
      )}

      <ConfirmActionDialog
        confirmLabel={pendingAction?.type === "delete" ? "Delete content" : "Archive content"}
        description={
          pendingAction?.type === "delete"
            ? "This permanently removes the content record from the teacher workspace."
            : "Archived content is removed from the active teaching workflow and student-facing discovery."
        }
        isLoading={archiveMutation.isPending || deleteMutation.isPending}
        open={Boolean(pendingAction)}
        title={pendingAction?.type === "delete" ? "Delete this content?" : "Archive this content?"}
        onClose={() => setPendingAction(null)}
        onConfirm={handleConfirmAction}
      />
    </div>
  );
}
