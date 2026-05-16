"use client";

import Link from "next/link";
import { useDeferredValue, useEffect, useMemo, useState } from "react";
import { Eye, FilePenLine, Plus, SendHorizonal, Square, Users } from "lucide-react";

import { AssessmentConfirmDialog } from "@/features/assessments/components/confirm-action-dialog";
import { AssessmentFilters } from "@/features/assessments/components/assessment-filters";
import { AssessmentStatusBadge } from "@/features/assessments/components/assessment-status-badge";
import { AssessmentTypeBadge } from "@/features/assessments/components/assessment-type-badge";
import { useTeacherAssignmentsQuery } from "@/features/content/hooks/use-content-selectors";
import {
  useCloseAssessmentMutation,
  usePublishAssessmentMutation,
  useTeacherAssessments,
} from "@/features/assessments/hooks/use-assessments";
import type { AssessmentSummary, AssessmentType } from "@/features/assessments/types/assessment";
import { formatAssessmentWindow } from "@/features/assessments/utils/assessment-format";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { InlineError } from "@/components/ui/inline-error";
import { PageHeader } from "@/components/ui/page-header";
import { PaginationControls } from "@/components/ui/pagination-controls";
import { APP_ROUTES } from "@/lib/constants/routes";

type PendingAction =
  | {
      type: "publish" | "close";
      assessment: AssessmentSummary;
    }
  | null;

export function TeacherAssessmentsPage() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<"ALL" | "DRAFT" | "PUBLISHED" | "CLOSED">("ALL");
  const [type, setType] = useState<AssessmentType | "ALL">("ALL");
  const [courseId, setCourseId] = useState("");
  const [batchId, setBatchId] = useState("");
  const [page, setPage] = useState(1);
  const [pendingAction, setPendingAction] = useState<PendingAction>(null);
  const deferredSearch = useDeferredValue(search);

  const assignmentsQuery = useTeacherAssignmentsQuery();
  const publishMutation = usePublishAssessmentMutation();
  const closeMutation = useCloseAssessmentMutation();

  useEffect(() => {
    setPage(1);
  }, [batchId, courseId, deferredSearch, status, type]);

  const courseOptions = (assignmentsQuery.data?.courses ?? []).map((course) => ({
    value: String(course.id),
    label: course.title,
    description: course.category,
  }));

  const batchOptions = (assignmentsQuery.data?.batches ?? [])
    .filter((batch) => (courseId ? String(batch.course.id) === courseId : true))
    .map((batch) => ({
      value: String(batch.id),
      label: batch.name,
      description: batch.course.title,
      courseId: String(batch.course.id),
    }));

  useEffect(() => {
    if (!batchId) {
      return;
    }

    const batchStillAvailable = batchOptions.some((batch) => batch.value === batchId);

    if (!batchStillAvailable) {
      setBatchId("");
    }
  }, [batchId, batchOptions]);

  const assessmentsQuery = useTeacherAssessments({
    page,
    pageSize: 10,
    search: deferredSearch.trim() || undefined,
    status,
    type,
    courseId: courseId || undefined,
    batchId: batchId || undefined,
  });

  const handleConfirmAction = async () => {
    if (!pendingAction) {
      return;
    }

    if (pendingAction.type === "publish") {
      await publishMutation.mutateAsync(pendingAction.assessment.id);
    } else {
      await closeMutation.mutateAsync(pendingAction.assessment.id);
    }

    setPendingAction(null);
  };

  const rows = useMemo(() => assessmentsQuery.data?.items ?? [], [assessmentsQuery.data?.items]);

  return (
    <div className="space-y-6">
      <PageHeader
        action={
          <Link href={APP_ROUTES.teacherAssessmentCreate}>
            <Button type="button">
              <Plus className="size-4" />
              Create assessment
            </Button>
          </Link>
        }
        description="Create, publish, close, and monitor assessments for your assigned batches with clear lifecycle controls."
        eyebrow="Teacher workspace"
        title="Assessments"
      />

      {assignmentsQuery.isError ? <InlineError message="Unable to load your assigned courses and batches." /> : null}
      {assessmentsQuery.isError ? <InlineError message="Unable to load assessments right now." /> : null}

      {!assignmentsQuery.isLoading && !(assignmentsQuery.data?.batches.length ?? 0) ? (
        <Card>
          <EmptyState
            description="Assessments become available after your teacher account is assigned to at least one batch."
            title="No assigned batches yet"
          />
        </Card>
      ) : (
        <>
          <AssessmentFilters
            batchId={batchId}
            batchOptions={batchOptions}
            courseId={courseId}
            courseOptions={courseOptions}
            search={search}
            status={status}
            type={type}
            onBatchChange={setBatchId}
            onCourseChange={setCourseId}
            onSearchChange={setSearch}
            onStatusChange={setStatus}
            onTypeChange={setType}
          />

          <Card className="space-y-4">
            {!assessmentsQuery.isLoading && !rows.length ? (
              <EmptyState
                description={
                  search || courseId || batchId || status !== "ALL" || type !== "ALL"
                    ? "Try clearing one or more filters to widen the assessment search."
                    : "Draft, published, and closed assessments will appear here after you create them."
                }
                title={search || courseId || batchId || status !== "ALL" || type !== "ALL" ? "No matching assessments" : "No assessments created yet"}
              />
            ) : (
              <div className="space-y-4">
                {rows.map((assessment) => (
                  <div className="rounded-[28px] border border-ink-100 bg-white/75 p-5" key={assessment.id}>
                    <div className="flex flex-col gap-5 xl:flex-row xl:items-start xl:justify-between">
                      <div className="space-y-4">
                        <div className="flex flex-wrap items-center gap-3">
                          <AssessmentStatusBadge status={assessment.status} />
                          <AssessmentTypeBadge type={assessment.type} />
                        </div>
                        <div>
                          <h3 className="text-2xl font-semibold text-ink-900">{assessment.title}</h3>
                          <p className="mt-2 max-w-3xl text-sm leading-6 text-ink-500">
                            {assessment.description || assessment.instructions || "No description provided yet."}
                          </p>
                        </div>
                        <div className="grid gap-4 text-sm text-ink-500 md:grid-cols-2 xl:grid-cols-4">
                          <Detail label="Course" value={assessment.course.title} />
                          <Detail label="Batch" value={assessment.batch.name} />
                          <Detail label="Window" value={formatAssessmentWindow(assessment.startAt, assessment.endAt)} />
                          <Detail label="Submissions" value={`${assessment.submissionCount} total • ${assessment.pendingEvaluationCount} pending review`} />
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-2 xl:w-72 xl:justify-end">
                        <Link href={APP_ROUTES.teacherAssessmentDetail(assessment.id)}>
                          <Button size="sm" type="button" variant="ghost">
                            <Eye className="size-4" />
                            View
                          </Button>
                        </Link>
                        <Link href={APP_ROUTES.teacherAssessmentEdit(assessment.id)}>
                          <Button disabled={!assessment.canEdit} size="sm" type="button" variant="outline">
                            <FilePenLine className="size-4" />
                            Edit
                          </Button>
                        </Link>
                        <Link href={APP_ROUTES.teacherAssessmentSubmissions(assessment.id)}>
                          <Button disabled={!assessment.canViewSubmissions} size="sm" type="button" variant="outline">
                            <Users className="size-4" />
                            Submissions
                          </Button>
                        </Link>
                        <Button
                          disabled={!assessment.canPublish || assessment.questionCount < 1}
                          size="sm"
                          type="button"
                          variant="secondary"
                          onClick={() => setPendingAction({ type: "publish", assessment })}
                        >
                          <SendHorizonal className="size-4" />
                          Publish
                        </Button>
                        <Button
                          disabled={!assessment.canClose}
                          size="sm"
                          type="button"
                          variant="danger"
                          onClick={() => setPendingAction({ type: "close", assessment })}
                        >
                          <Square className="size-4" />
                          Close
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {(assessmentsQuery.data?.meta.total ?? 0) > 0 ? (
              <PaginationControls
                page={assessmentsQuery.data?.meta.page ?? page}
                totalItems={assessmentsQuery.data?.meta.total ?? 0}
                totalPages={assessmentsQuery.data?.meta.totalPages ?? 1}
                onPageChange={setPage}
              />
            ) : null}
          </Card>
        </>
      )}

      <AssessmentConfirmDialog
        confirmLabel={pendingAction?.type === "close" ? "Close assessment" : "Publish assessment"}
        description={
          pendingAction?.type === "close"
            ? "Students will no longer be able to attempt this assessment after it is closed."
            : "Publishing makes the assessment available to eligible students during its schedule window and sends them an email notification."
        }
        isLoading={publishMutation.isPending || closeMutation.isPending}
        open={Boolean(pendingAction)}
        title={pendingAction?.type === "close" ? "Close this assessment?" : "Publish this assessment?"}
        onClose={() => setPendingAction(null)}
        onConfirm={handleConfirmAction}
      />
    </div>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[24px] border border-ink-100 bg-white/80 px-4 py-4">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ink-400">{label}</p>
      <p className="mt-2 text-sm font-medium text-ink-800">{value}</p>
    </div>
  );
}
