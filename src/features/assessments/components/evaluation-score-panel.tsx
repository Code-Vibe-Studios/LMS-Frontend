"use client";

import { Card } from "@/components/ui/card";
import type { AssessmentAttempt } from "@/features/assessments/types/assessment";
import { formatMarks, formatPercentage } from "@/features/assessments/utils/assessment-format";

export function EvaluationScorePanel({ attempt }: { attempt: AssessmentAttempt }) {
  return (
    <Card className="space-y-4">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-ocean-600">Evaluation summary</p>

      <div className="grid gap-4 text-sm text-ink-500">
        <div className="rounded-[24px] border border-ink-100 bg-white/70 px-4 py-4">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ink-400">Student</p>
          <p className="mt-2 text-base font-semibold text-ink-900">{attempt.studentName ?? "Student"}</p>
          {attempt.studentEmail ? <p className="mt-1 text-sm text-ink-500">{attempt.studentEmail}</p> : null}
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <Metric label="Attempt" value={`#${attempt.attemptNumber}`} />
          <Metric label="Status" value={attempt.status.replaceAll("_", " ")} />
          <Metric label="Score" value={formatMarks(attempt.awardedMarks, attempt.totalMarks)} />
          <Metric label="Percentage" value={formatPercentage(attempt.percentage)} />
        </div>
      </div>
    </Card>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[24px] border border-ink-100 bg-white/70 px-4 py-4">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ink-400">{label}</p>
      <p className="mt-2 text-lg font-semibold text-ink-900">{value}</p>
    </div>
  );
}
