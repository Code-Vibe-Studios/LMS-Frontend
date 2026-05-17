"use client";

import Link from "next/link";
import { useState } from "react";
import { Archive, ArrowLeft, Copy, FilePenLine, LineChart, SendHorizonal, Square, Users } from "lucide-react";

import { AssessmentConfirmDialog } from "@/features/assessments/components/confirm-action-dialog";
import { AssessmentStatusBadge } from "@/features/assessments/components/assessment-status-badge";
import { AssessmentTypeBadge } from "@/features/assessments/components/assessment-type-badge";
import {
  useArchiveAssessmentMutation,
  useCloseAssessmentMutation,
  useDuplicateAssessmentMutation,
  usePublishAssessmentMutation,
  useTeacherAssessment,
} from "@/features/assessments/hooks/use-assessments";
import { formatAssessmentWindow, formatQuestionType, formatResultPublishMode } from "@/features/assessments/utils/assessment-format";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { InlineError } from "@/components/ui/inline-error";
import { PageHeader } from "@/components/ui/page-header";
import { Textarea } from "@/components/ui/textarea";
import { APP_ROUTES } from "@/lib/constants/routes";

export function TeacherAssessmentDetailPage({ assessmentId }: { assessmentId: number }) {
  const assessmentQuery = useTeacherAssessment(assessmentId);
  const publishMutation = usePublishAssessmentMutation();
  const closeMutation = useCloseAssessmentMutation();
  const duplicateMutation = useDuplicateAssessmentMutation();
  const archiveMutation = useArchiveAssessmentMutation();
  const [pendingAction, setPendingAction] = useState<"publish" | "close" | "duplicate" | "archive" | null>(null);
  const [notifyStudents, setNotifyStudents] = useState(true);
  const [customMessage, setCustomMessage] = useState("");

  const assessment = assessmentQuery.data;

  const handleConfirm = async () => {
    if (!assessment || !pendingAction) {
      return;
    }

    if (pendingAction === "publish") {
      await publishMutation.mutateAsync({
        assessmentId: assessment.id,
        payload: {
          notifyStudents,
          customMessage: customMessage.trim() || null,
        },
      });
    } else if (pendingAction === "close") {
      await closeMutation.mutateAsync({
        assessmentId: assessment.id,
        payload: {
          notifyStudents,
          customMessage: customMessage.trim() || null,
        },
      });
    } else if (pendingAction === "duplicate") {
      await duplicateMutation.mutateAsync(assessment.id);
    } else {
      await archiveMutation.mutateAsync(assessment.id);
    }

    setNotifyStudents(true);
    setCustomMessage("");
    setPendingAction(null);
  };

  if (assessmentQuery.isLoading && !assessment) {
    return (
      <div className="space-y-6">
        <div className="h-32 animate-pulse rounded-[32px] bg-ink-50" />
        <div className="h-[560px] animate-pulse rounded-[32px] bg-ink-50" />
      </div>
    );
  }

  if (assessmentQuery.isError || !assessment) {
    return (
      <Card className="space-y-4">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-ocean-600">Teacher assessment</p>
        <h1 className="font-display text-4xl text-ink-900">Assessment unavailable</h1>
        <InlineError message="We couldn't load this assessment. It may no longer exist or access may have changed." />
        <Link href={APP_ROUTES.teacherAssessments}>
          <Button type="button" variant="outline">
            <ArrowLeft className="size-4" />
            Back to assessments
          </Button>
        </Link>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        action={
          <div className="flex flex-wrap gap-3">
            <Link href={APP_ROUTES.teacherAssessments}>
              <Button type="button" variant="outline">
                <ArrowLeft className="size-4" />
                Back
              </Button>
            </Link>
            <Link href={APP_ROUTES.teacherAssessmentEdit(assessment.id)}>
              <Button disabled={!assessment.canEdit} type="button" variant="outline">
                <FilePenLine className="size-4" />
                Edit
              </Button>
            </Link>
            <Link href={APP_ROUTES.teacherAssessmentSubmissions(assessment.id)}>
              <Button type="button" variant="secondary">
                <Users className="size-4" />
                View submissions
              </Button>
            </Link>
            <Link href={APP_ROUTES.teacherAssessmentAnalytics(assessment.id)}>
              <Button type="button" variant="outline">
                <LineChart className="size-4" />
                Analytics
              </Button>
            </Link>
          </div>
        }
        description="Review the assessment structure, lifecycle rules, and question bank before students begin attempting it."
        eyebrow="Teacher workspace"
        title={assessment.title}
      />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.3fr)_380px]">
        <div className="space-y-6">
          <Card className="space-y-5">
            <div className="flex flex-wrap items-center gap-3">
              <AssessmentStatusBadge status={assessment.status} />
              <AssessmentTypeBadge type={assessment.type} />
            </div>
            <p className="text-sm leading-7 text-ink-600">{assessment.description || assessment.instructions || "No description provided yet."}</p>
            {assessment.instructions ? (
              <div className="rounded-[24px] border border-ink-100 bg-white/75 px-5 py-4 text-sm leading-6 text-ink-600">
                {assessment.instructions}
              </div>
            ) : null}
          </Card>

          <Card className="space-y-4">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-ocean-600">Questions</p>
            {assessment.questions.length ? (
              <div className="space-y-4">
                {assessment.questions.map((question, index) => (
                  <div className="rounded-[24px] border border-ink-100 bg-white/75 p-5" key={question.id}>
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="rounded-full bg-ocean-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-ocean-600">
                        Q{index + 1}
                      </span>
                      <span className="text-sm font-medium text-ink-500">{formatQuestionType(question.type)}</span>
                      <span className="text-sm font-medium text-ink-500">{question.marks} marks</span>
                    </div>
                    <h3 className="mt-3 text-lg font-semibold text-ink-900">{question.questionText}</h3>
                    {question.options.length ? (
                      <ul className="mt-4 space-y-2 text-sm text-ink-600">
                        {question.options.map((option) => (
                          <li
                            className={`rounded-2xl border px-4 py-3 ${
                              option.isCorrect ? "border-success-200 bg-success-50 text-success-500" : "border-ink-100 bg-white/75"
                            }`}
                            key={option.id}
                          >
                            {option.text}
                          </li>
                        ))}
                      </ul>
                    ) : question.expectedAnswerGuidance ? (
                      <div className="mt-4 rounded-[20px] border border-ocean-200 bg-ocean-50 px-4 py-4 text-sm leading-6 text-ocean-600">
                        {question.expectedAnswerGuidance}
                      </div>
                    ) : null}
                  </div>
                ))}
              </div>
            ) : (
              <InlineError message="This draft has no questions yet. Add at least one valid question before publishing." />
            )}
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="space-y-4">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-ocean-600">Assessment details</p>
            <Detail label="Course" value={assessment.course.title} />
            <Detail label="Batch" value={assessment.batch.name} />
            <Detail label="Window" value={formatAssessmentWindow(assessment.startAt, assessment.endAt)} />
            <Detail label="Duration" value={`${assessment.durationMinutes} minutes`} />
            <Detail label="Marks" value={`${assessment.totalMarks} total • ${assessment.passMarks} pass`} />
            <Detail label="Attempts" value={`${assessment.maxAttempts}`} />
            <Detail label="Result mode" value={formatResultPublishMode(assessment.resultPublishMode)} />
            <Detail label="Submissions" value={`${assessment.submissionCount} total • ${assessment.pendingEvaluationCount} pending`} />
          </Card>

          <Card className="space-y-4">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-ocean-600">Lifecycle actions</p>
            {assessment.lifecycleMessage ? (
              <div className="rounded-[24px] border border-ocean-200 bg-ocean-50 px-4 py-4 text-sm leading-6 text-ocean-600">
                {assessment.lifecycleMessage}
              </div>
            ) : null}
            <div className="flex flex-col gap-3">
              <Button
                disabled={!assessment.canDuplicate}
                type="button"
                variant="outline"
                onClick={() => setPendingAction("duplicate")}
              >
                <Copy className="size-4" />
                Duplicate assessment
              </Button>
              <Button
                disabled={!assessment.canPublish || assessment.questions.length < 1}
                type="button"
                variant="secondary"
                onClick={() => setPendingAction("publish")}
              >
                <SendHorizonal className="size-4" />
                Publish assessment
              </Button>
              <Button disabled={!assessment.canClose} type="button" variant="danger" onClick={() => setPendingAction("close")}>
                <Square className="size-4" />
                Close assessment
              </Button>
              <Button
                disabled={!assessment.canArchive}
                type="button"
                variant="danger"
                onClick={() => setPendingAction("archive")}
              >
                <Archive className="size-4" />
                Archive assessment
              </Button>
            </div>
          </Card>
        </div>
      </div>

      <AssessmentConfirmDialog
        confirmLabel={
          pendingAction === "close"
            ? "Close assessment"
            : pendingAction === "archive"
              ? "Archive assessment"
              : pendingAction === "duplicate"
                ? "Duplicate assessment"
                : "Publish assessment"
        }
        description={
          pendingAction === "close"
            ? "Students will lose access to active attempts and no new attempts can start after closure."
            : pendingAction === "archive"
              ? "Archived assessments are hidden from the active teacher workflow."
              : pendingAction === "duplicate"
                ? "A new draft copy with the same configuration and questions will be created."
            : "Students assigned to this batch will be able to view the assessment once it is published and will receive an email notification."
        }
        isLoading={
          publishMutation.isPending ||
          closeMutation.isPending ||
          duplicateMutation.isPending ||
          archiveMutation.isPending
        }
        open={Boolean(pendingAction)}
        title={
          pendingAction === "close"
            ? "Close this assessment?"
            : pendingAction === "archive"
              ? "Archive this assessment?"
              : pendingAction === "duplicate"
                ? "Duplicate this assessment?"
                : "Publish this assessment?"
        }
        onClose={() => setPendingAction(null)}
        onConfirm={handleConfirm}
      >
        {pendingAction === "publish" || pendingAction === "close" ? (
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
    <div className="rounded-[24px] border border-ink-100 bg-white/75 px-4 py-4">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ink-400">{label}</p>
      <p className="mt-2 text-sm font-medium text-ink-800">{value}</p>
    </div>
  );
}
