"use client";

import { Card } from "@/components/ui/card";
import { InlineError } from "@/components/ui/inline-error";
import { useTeacherAttemptById } from "@/features/assessments/hooks/use-assessments";
import { TeacherAssessmentReviewPage } from "@/features/assessments/teacher-assessment-review-page";

export function TeacherAttemptEvaluatePage({ attemptId }: { attemptId: number }) {
  const attemptQuery = useTeacherAttemptById(attemptId);
  const attempt = attemptQuery.data;

  if (attemptQuery.isLoading && !attempt) {
    return (
      <div className="space-y-6">
        <div className="h-32 animate-pulse rounded-[32px] bg-ink-50" />
        <div className="h-[720px] animate-pulse rounded-[32px] bg-ink-50" />
      </div>
    );
  }

  if (attemptQuery.isError || !attempt) {
    return (
      <Card className="space-y-4">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-ocean-600">Submission review</p>
        <h1 className="font-display text-4xl text-ink-900">Attempt unavailable</h1>
        <InlineError message="We couldn't load this assessment attempt for review." />
      </Card>
    );
  }

  return (
    <TeacherAssessmentReviewPage
      assessmentId={attempt.assessmentId}
      attemptId={attempt.attemptId}
    />
  );
}
