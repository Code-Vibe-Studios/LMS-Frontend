"use client";

import Link from "next/link";

import { useStudentAssessment, useStudentCurrentAttempt } from "@/features/assessments/hooks/use-assessments";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { APP_ROUTES } from "@/lib/constants/routes";

export function StudentAssessmentSubmittedPage({ assessmentId }: { assessmentId: number }) {
  const assessmentQuery = useStudentAssessment(assessmentId);
  const attemptQuery = useStudentCurrentAttempt(assessmentId);
  const assessment = assessmentQuery.data;
  const attempt = attemptQuery.data ?? assessment?.currentAttempt ?? null;

  return (
    <div className="space-y-6">
      <PageHeader
        description="Your attempt has been recorded. You can return to the assessment list or open the result page when it becomes available."
        eyebrow="Student workspace"
        title="Assessment submitted"
      />

      <Card className="space-y-5">
        <div className="rounded-[28px] border border-success-200 bg-success-50 px-6 py-6 text-success-500">
          <p className="text-sm font-semibold uppercase tracking-[0.18em]">Submission confirmed</p>
          <h2 className="mt-3 font-display text-3xl text-success-500">{assessment?.title ?? "Assessment"}</h2>
          <p className="mt-3 text-sm leading-6">
            Submitted {attempt?.submittedAt ? new Date(attempt.submittedAt).toLocaleString() : "just now"}.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <Metric label="Status" value={attempt?.status?.replaceAll("_", " ") || "Submitted"} />
          <Metric label="Evaluation" value={assessment?.resultAvailable ? "Result available" : "Pending"} />
          <Metric label="Result policy" value={assessment?.resultPublishMode?.replaceAll("_", " ") || "After evaluation"} />
        </div>

        <div className="flex flex-wrap gap-3">
          <Link href={APP_ROUTES.studentAssessments}>
            <Button type="button" variant="outline">
              Back to assessments
            </Button>
          </Link>
          {assessment?.canViewResult || assessment?.resultAvailable ? (
            <Link href={APP_ROUTES.studentAssessmentResult(assessmentId)}>
              <Button type="button">View result</Button>
            </Link>
          ) : null}
        </div>
      </Card>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[24px] border border-ink-100 bg-white/75 px-4 py-4">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ink-400">{label}</p>
      <p className="mt-2 text-lg font-semibold text-ink-900">{value}</p>
    </div>
  );
}
