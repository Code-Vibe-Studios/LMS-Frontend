"use client";

import Link from "next/link";
import { useDeferredValue, useEffect, useState } from "react";
import { ArrowLeft, BellRing, Eye, SendHorizonal } from "lucide-react";

import { AssessmentConfirmDialog } from "@/features/assessments/components/confirm-action-dialog";
import { SubmissionStatusPill } from "@/features/assessments/components/submission-status-pill";
import {
  useReleaseResultsMutation,
  useSendEvaluationReminderMutation,
  useTeacherAssessment,
  useTeacherSubmissions,
} from "@/features/assessments/hooks/use-assessments";
import { formatMarks, formatPercentage } from "@/features/assessments/utils/assessment-format";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { InlineError } from "@/components/ui/inline-error";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/ui/page-header";
import { PaginationControls } from "@/components/ui/pagination-controls";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { APP_ROUTES } from "@/lib/constants/routes";

const submissionStatuses = [
  { value: "ALL", label: "All submissions" },
  { value: "SUBMITTED", label: "Submitted" },
  { value: "AUTO_EVALUATED", label: "Auto evaluated" },
  { value: "PENDING_EVALUATION", label: "Pending evaluation" },
  { value: "MANUAL_EVALUATION_PENDING", label: "Manual evaluation pending" },
  { value: "EVALUATED", label: "Evaluated" },
  { value: "RESULT_PUBLISHED", label: "Result published" },
  { value: "RESULT_RELEASED", label: "Result released" },
] as const;

export function TeacherAssessmentSubmissionsPage({ assessmentId }: { assessmentId: number }) {
  const [status, setStatus] = useState<(typeof submissionStatuses)[number]["value"]>("ALL");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [showReleaseDialog, setShowReleaseDialog] = useState(false);
  const [notifyStudents, setNotifyStudents] = useState(true);
  const [releaseMessage, setReleaseMessage] = useState("");
  const deferredSearch = useDeferredValue(search);

  useEffect(() => {
    setPage(1);
  }, [deferredSearch, status]);

  const assessmentQuery = useTeacherAssessment(assessmentId);
  const submissionsQuery = useTeacherSubmissions(assessmentId, {
    page,
    pageSize: 10,
    search: deferredSearch.trim() || undefined,
    status,
  });
  const releaseResultsMutation = useReleaseResultsMutation();
  const reminderMutation = useSendEvaluationReminderMutation();

  const assessment = assessmentQuery.data;
  const submissions = submissionsQuery.data?.items ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        action={
          <div className="flex flex-wrap gap-3">
            <Link href={APP_ROUTES.teacherAssessmentDetail(assessmentId)}>
              <Button type="button" variant="outline">
                <ArrowLeft className="size-4" />
                Back to assessment
              </Button>
            </Link>
            {assessment?.resultPublishMode === "MANUAL_RELEASE" ? (
              <Button type="button" variant="secondary" onClick={() => setShowReleaseDialog(true)}>
                <SendHorizonal className="size-4" />
                Release results
              </Button>
            ) : null}
            <Button
              disabled={!assessment || !submissions.length}
              isLoading={reminderMutation.isPending}
              type="button"
              variant="outline"
              onClick={() =>
                reminderMutation.mutate({
                  assessmentId,
                  payload: {
                    notifyEvaluators: true,
                  },
                })
              }
            >
              <BellRing className="size-4" />
              Send evaluator reminder
            </Button>
          </div>
        }
        description="Review attempt status, open individual submissions, and release results when your policy requires it."
        eyebrow="Teacher workspace"
        title={assessment ? `${assessment.title} submissions` : "Assessment submissions"}
      />

      {assessmentQuery.isError ? <InlineError message="Unable to load assessment details." /> : null}
      {submissionsQuery.isError ? <InlineError message="Unable to load submissions right now." /> : null}

      <Card className="space-y-4">
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_220px]">
          <Input placeholder="Search by student name" value={search} onChange={(event) => setSearch(event.target.value)} />
          <Select value={status} onChange={(event) => setStatus(event.target.value as (typeof submissionStatuses)[number]["value"])}>
            {submissionStatuses.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        </div>

        {!submissionsQuery.isLoading && !submissions.length ? (
          <EmptyState
            description={
              search || status !== "ALL"
                ? "Try adjusting the student search or submission status filter."
                : "Student attempts will appear here once learners begin submitting this assessment."
            }
            title={search || status !== "ALL" ? "No submissions found" : "No submissions yet"}
          />
        ) : (
          <div className="space-y-4">
            {submissions.map((submission) => (
              <div className="flex flex-col gap-4 rounded-[24px] border border-ink-100 bg-white/70 p-5 lg:flex-row lg:items-center lg:justify-between" key={submission.attemptId}>
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-3">
                    <SubmissionStatusPill status={submission.status} />
                    <span className="text-sm font-medium text-ink-500">Attempt #{submission.attemptNumber}</span>
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-ink-900">{submission.studentName}</h3>
                    <p className="mt-1 text-sm text-ink-500">{submission.studentEmail || "No email available"}</p>
                  </div>
                  <div className="flex flex-wrap gap-4 text-sm text-ink-500">
                    <span>Submitted: {submission.submittedAt ? new Date(submission.submittedAt).toLocaleString() : "Not yet"}</span>
                    <span>Score: {formatMarks(submission.awardedMarks, submission.totalMarks)}</span>
                    <span>Percentage: {formatPercentage(submission.percentage)}</span>
                  </div>
                </div>

                <Link href={APP_ROUTES.teacherAssessmentAttemptEvaluate(submission.attemptId)}>
                  <Button type="button" variant="outline">
                    <Eye className="size-4" />
                    Evaluate
                  </Button>
                </Link>
              </div>
            ))}
          </div>
        )}

        {(submissionsQuery.data?.meta.total ?? 0) > 0 ? (
          <PaginationControls
            page={submissionsQuery.data?.meta.page ?? page}
            totalItems={submissionsQuery.data?.meta.total ?? 0}
            totalPages={submissionsQuery.data?.meta.totalPages ?? 1}
            onPageChange={setPage}
          />
        ) : null}
      </Card>

      <AssessmentConfirmDialog
        confirmLabel="Release results"
        description="Students will be able to open their results once the release is complete."
        isLoading={releaseResultsMutation.isPending}
        open={showReleaseDialog}
        title="Release results for this assessment?"
        onClose={() => setShowReleaseDialog(false)}
        onConfirm={async () => {
          await releaseResultsMutation.mutateAsync({
            assessmentId,
            payload: {
              notifyStudents,
              customMessage: releaseMessage.trim() || null,
            },
          });
          setShowReleaseDialog(false);
          setNotifyStudents(true);
          setReleaseMessage("");
        }}
      >
        <div className="space-y-3 rounded-[24px] border border-ink-100 bg-white/70 p-4">
          <label className="flex items-center gap-3 text-sm font-medium text-ink-700">
            <input
              checked={notifyStudents}
              className="size-4"
              type="checkbox"
              onChange={(event) => setNotifyStudents(event.target.checked)}
            />
            Notify all students by email when results are published
          </label>
          <Textarea
            placeholder="Optional custom result release email message"
            value={releaseMessage}
            onChange={(event) => setReleaseMessage(event.target.value)}
          />
        </div>
      </AssessmentConfirmDialog>
    </div>
  );
}
