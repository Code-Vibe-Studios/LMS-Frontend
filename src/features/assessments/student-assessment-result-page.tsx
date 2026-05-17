"use client";

import { isAxiosError } from "axios";
import Link from "next/link";

import { ResultSummaryCard } from "@/features/assessments/components/result-summary-card";
import { useStudentAssessment, useStudentAssessmentResult } from "@/features/assessments/hooks/use-assessments";
import { formatQuestionType } from "@/features/assessments/utils/assessment-format";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { InlineError } from "@/components/ui/inline-error";
import { PageHeader } from "@/components/ui/page-header";
import { APP_ROUTES } from "@/lib/constants/routes";

export function StudentAssessmentResultPage({ assessmentId }: { assessmentId: number }) {
  const assessmentQuery = useStudentAssessment(assessmentId);
  const resultQuery = useStudentAssessmentResult(assessmentId);
  const result = resultQuery.data;

  const resultUnavailable =
    resultQuery.isError && isAxiosError(resultQuery.error) && resultQuery.error.response?.status === 404;

  return (
    <div className="space-y-6">
      <PageHeader
        action={
          <Link href={APP_ROUTES.studentAssessments}>
            <Button type="button" variant="outline">
              Back to assessments
            </Button>
          </Link>
        }
        description="Review your score, pass status, teacher feedback, and any question-wise breakdown released by your institute."
        eyebrow="Student workspace"
        title="Assessment result"
      />

      {resultQuery.isError && !resultUnavailable ? <InlineError message="Unable to load your assessment result right now." /> : null}

      {result ? (
        <>
          <ResultSummaryCard result={result} />
          {!result.canViewAnswerKey ? (
            <Card>
              <InlineError message="Your institute has hidden question-level answer review for this result." />
            </Card>
          ) : result.questionResults.length ? (
            <Card className="space-y-4">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-ocean-600">Question-wise review</p>
              <div className="space-y-4">
                {result.questionResults.map((question, index) => (
                  <div className="rounded-[24px] border border-ink-100 bg-white/75 p-5" key={question.questionId}>
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="rounded-full bg-ocean-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-ocean-600">
                        Q{index + 1}
                      </span>
                      <span className="text-sm font-medium text-ink-500">{formatQuestionType(question.type)}</span>
                      <span className="text-sm font-medium text-ink-500">
                        {question.awardedMarks}/{question.marks} marks
                      </span>
                    </div>
                    <h3 className="mt-3 text-lg font-semibold text-ink-900">{question.questionText}</h3>
                    {question.feedback ? <p className="mt-3 text-sm leading-6 text-ink-500">{question.feedback}</p> : null}
                  </div>
                ))}
              </div>
            </Card>
          ) : null}
        </>
      ) : (
        <Card>
          <InlineError
            message={
              assessmentQuery.data?.resultAvailable
                ? "The result exists but could not be loaded."
                : "Your result is not published yet."
            }
          />
        </Card>
      )}
    </div>
  );
}
