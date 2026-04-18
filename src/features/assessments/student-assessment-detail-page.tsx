"use client";

import Link from "next/link";
import { startTransition } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Play, RefreshCcw } from "lucide-react";

import {
  useStartAssessmentAttemptMutation,
  useStudentAssessment,
} from "@/features/assessments/hooks/use-assessments";
import { formatAssessmentWindow, formatResultPublishMode } from "@/features/assessments/utils/assessment-format";
import { AssessmentStatusBadge } from "@/features/assessments/components/assessment-status-badge";
import { AssessmentTypeBadge } from "@/features/assessments/components/assessment-type-badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { InlineError } from "@/components/ui/inline-error";
import { PageHeader } from "@/components/ui/page-header";
import { APP_ROUTES } from "@/lib/constants/routes";

export function StudentAssessmentDetailPage({ assessmentId }: { assessmentId: number }) {
  const router = useRouter();
  const assessmentQuery = useStudentAssessment(assessmentId);
  const startAttemptMutation = useStartAssessmentAttemptMutation();
  const assessment = assessmentQuery.data;

  if (assessmentQuery.isLoading && !assessment) {
    return (
      <div className="space-y-6">
        <div className="h-32 animate-pulse rounded-[32px] bg-ink-50" />
        <div className="h-[480px] animate-pulse rounded-[32px] bg-ink-50" />
      </div>
    );
  }

  if (assessmentQuery.isError || !assessment) {
    return (
      <Card className="space-y-4">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-ocean-600">Student assessment</p>
        <h1 className="font-display text-4xl text-ink-900">Assessment unavailable</h1>
        <InlineError message="We couldn't load this assessment. It may be outside your assigned scope or temporarily unavailable." />
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        action={
          <Link href={APP_ROUTES.studentAssessments}>
            <Button type="button" variant="outline">
              <ArrowLeft className="size-4" />
              Back to assessments
            </Button>
          </Link>
        }
        description="Read the assessment instructions, confirm the timing rules, and start when you are ready."
        eyebrow="Student workspace"
        title={assessment.title}
      />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.25fr)_360px]">
        <Card className="space-y-5">
          <div className="flex flex-wrap items-center gap-3">
            <AssessmentStatusBadge status={assessment.status} />
            <AssessmentTypeBadge type={assessment.type} />
          </div>

          <p className="text-sm leading-7 text-ink-600">{assessment.description || "No description provided yet."}</p>
          <div className="rounded-[24px] border border-ink-100 bg-white/75 px-5 py-5 text-sm leading-7 text-ink-600 whitespace-pre-wrap">
            {assessment.instructions || "No special instructions were provided for this assessment."}
          </div>
        </Card>

        <div className="space-y-6">
          <Card className="space-y-4">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-ocean-600">Attempt rules</p>
            <Detail label="Schedule" value={formatAssessmentWindow(assessment.startAt, assessment.endAt)} />
            <Detail label="Duration" value={`${assessment.durationMinutes} minutes`} />
            <Detail label="Marks" value={`${assessment.totalMarks} total • ${assessment.passMarks} pass`} />
            <Detail label="Attempts left" value={String(assessment.attemptsLeft ?? assessment.maxAttempts)} />
            <Detail label="Late submission" value={assessment.allowLateSubmission ? "Allowed" : "Not allowed"} />
            <Detail label="Result mode" value={formatResultPublishMode(assessment.resultPublishMode)} />
          </Card>

          <Card className="space-y-4">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-ocean-600">Ready to begin?</p>
            {assessment.canContinueAttempt ? (
              <Link href={APP_ROUTES.studentAssessmentAttempt(assessment.id)}>
                <Button type="button" variant="secondary">
                  <RefreshCcw className="size-4" />
                  Continue attempt
                </Button>
              </Link>
            ) : assessment.canStartAttempt ? (
              <Button
                isLoading={startAttemptMutation.isPending}
                type="button"
                onClick={async () => {
                  await startAttemptMutation.mutateAsync(assessment.id);

                  startTransition(() => {
                    router.push(APP_ROUTES.studentAssessmentAttempt(assessment.id));
                  });
                }}
              >
                <Play className="size-4" />
                Start assessment
              </Button>
            ) : assessment.canViewResult ? (
              <Link href={APP_ROUTES.studentAssessmentResult(assessment.id)}>
                <Button type="button">View result</Button>
              </Link>
            ) : (
              <div className="rounded-[24px] border border-ocean-200 bg-ocean-50 px-4 py-4 text-sm leading-6 text-ocean-600">
                This assessment cannot be started right now. It may be outside the scheduled window or your attempts have been used.
              </div>
            )}
          </Card>
        </div>
      </div>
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
