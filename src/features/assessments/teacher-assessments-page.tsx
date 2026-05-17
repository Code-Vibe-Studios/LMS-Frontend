"use client";

import Link from "next/link";
import { useDeferredValue, useEffect, useMemo, useState } from "react";
import { Archive, Copy, Eye, FilePenLine, LineChart, Plus, SendHorizonal, Square, Users } from "lucide-react";

import { AssessmentConfirmDialog } from "@/features/assessments/components/confirm-action-dialog";
import { AssessmentFilters } from "@/features/assessments/components/assessment-filters";
import { AssessmentStatusBadge } from "@/features/assessments/components/assessment-status-badge";
import { AssessmentTypeBadge } from "@/features/assessments/components/assessment-type-badge";
import { useTeacherAssignmentsQuery } from "@/features/content/hooks/use-content-selectors";
import {
  useArchiveAssessmentMutation,
  useCloseAssessmentMutation,
  useDuplicateAssessmentMutation,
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
import { Textarea } from "@/components/ui/textarea";
import { APP_ROUTES } from "@/lib/constants/routes";

type PendingAction =
  | {
      type: "publish" | "close" | "duplicate" | "archive";
      assessment: AssessmentSummary;
    }
  | null;

export function TeacherAssessmentsPage() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<"ALL" | "DRAFT" | "PUBLISHED" | "CLOSED" | "ARCHIVED">("ALL");
  const [type, setType] = useState<AssessmentType | "ALL">("ALL");
  const [courseId, setCourseId] = useState("");
  const [batchId, setBatchId] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [page, setPage] = useState(1);
  const [pendingAction, setPendingAction] = useState<PendingAction>(null);
  const [notifyStudents, setNotifyStudents] = useState(true);
  const [customMessage, setCustomMessage] = useState("");
  const deferredSearch = useDeferredValue(search);

  const assignmentsQuery = useTeacherAssignmentsQuery();
  const publishMutation = usePublishAssessmentMutation();
  const closeMutation = useCloseAssessmentMutation();
  const duplicateMutation = useDuplicateAssessmentMutation();
  const archiveMutation = useArchiveAssessmentMutation();

  useEffect(() => {
    setPage(1);
  }, [batchId, courseId, dateFrom, dateTo, deferredSearch, status, type]);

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
    dateFrom: dateFrom || undefined,
    dateTo: dateTo || undefined,
  });

  const handleConfirmAction = async () => {
    if (!pendingAction) {
      return;
    }

    if (pendingAction.type === "publish") {
      await publishMutation.mutateAsync({
        assessmentId: pendingAction.assessment.id,
        payload: {
          notifyStudents,
          customMessage: customMessage.trim() || null,
        },
      });
    } else if (pendingAction.type === "close") {
      await closeMutation.mutateAsync({
        assessmentId: pendingAction.assessment.id,
        payload: {
          notifyStudents,
          customMessage: customMessage.trim() || null,
        },
      });
    } else if (pendingAction.type === "duplicate") {
      await duplicateMutation.mutateAsync(pendingAction.assessment.id);
    } else {
      await archiveMutation.mutateAsync(pendingAction.assessment.id);
    }

    setNotifyStudents(true);
    setCustomMessage("");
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
            onDateFromChange={setDateFrom}
            onDateToChange={setDateTo}
            onSearchChange={setSearch}
            onStatusChange={setStatus}
            onTypeChange={setType}
            dateFrom={dateFrom}
            dateTo={dateTo}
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
                        <Link href={APP_ROUTES.teacherAssessmentSubmissions(assessment.id)}>
                          <Button disabled={!assessment.canEvaluate} size="sm" type="button" variant="outline">
                            <FilePenLine className="size-4" />
                            Evaluate
                          </Button>
                        </Link>
                        <Link href={APP_ROUTES.teacherAssessmentAnalytics(assessment.id)}>
                          <Button disabled={!assessment.canViewAnalytics} size="sm" type="button" variant="outline">
                            <LineChart className="size-4" />
                            Analytics
                          </Button>
                        </Link>
                        <Button
                          disabled={!assessment.canDuplicate}
                          size="sm"
                          type="button"
                          variant="outline"
                          onClick={() => setPendingAction({ type: "duplicate", assessment })}
                        >
                          <Copy className="size-4" />
                          Duplicate
                        </Button>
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
                        <Button
                          disabled={!assessment.canArchive}
                          size="sm"
                          type="button"
                          variant="danger"
                          onClick={() => setPendingAction({ type: "archive", assessment })}
                        >
                          <Archive className="size-4" />
                          Archive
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
        confirmLabel={
          pendingAction?.type === "close"
            ? "Close assessment"
            : pendingAction?.type === "archive"
              ? "Archive assessment"
              : pendingAction?.type === "duplicate"
                ? "Duplicate assessment"
                : "Publish assessment"
        }
        description={
          pendingAction?.type === "close"
            ? "Students will no longer be able to attempt this assessment after it is closed."
            : pendingAction?.type === "archive"
              ? "Archived assessments are hidden from active teaching workflows."
              : pendingAction?.type === "duplicate"
                ? "A new draft copy will be created from this assessment."
            : "Publishing makes the assessment available to eligible students during its schedule window and sends them an email notification."
        }
        isLoading={
          publishMutation.isPending ||
          closeMutation.isPending ||
          duplicateMutation.isPending ||
          archiveMutation.isPending
        }
        open={Boolean(pendingAction)}
        title={
          pendingAction?.type === "close"
            ? "Close this assessment?"
            : pendingAction?.type === "archive"
              ? "Archive this assessment?"
              : pendingAction?.type === "duplicate"
                ? "Duplicate this assessment?"
                : "Publish this assessment?"
        }
        onClose={() => setPendingAction(null)}
        onConfirm={handleConfirmAction}
      >
        {pendingAction?.type === "publish" || pendingAction?.type === "close" ? (
          <div className="space-y-3 rounded-[24px] border border-ink-100 bg-white/70 p-4">
            <label className="flex items-center gap-3 text-sm font-medium text-ink-700">
              <input
                checked={notifyStudents}
                className="size-4"
                type="checkbox"
                onChange={(event) => setNotifyStudents(event.target.checked)}
              />
              Notify students by email
            </label>
            <Textarea
              placeholder="Optional custom email message"
              value={customMessage}
              onChange={(event) => setCustomMessage(event.target.value)}
            />
          </div>
        ) : null}
      </AssessmentConfirmDialog>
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
