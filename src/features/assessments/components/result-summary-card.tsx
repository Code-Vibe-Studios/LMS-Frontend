"use client";

import { Card } from "@/components/ui/card";
import type { AssessmentResult } from "@/features/assessments/types/assessment";
import { formatMarks, formatPercentage } from "@/features/assessments/utils/assessment-format";

export function ResultSummaryCard({ result }: { result: AssessmentResult }) {
  return (
    <Card className="space-y-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-ocean-600">Result summary</p>
          <h2 className="mt-2 font-display text-3xl text-ink-900">{result.assessmentTitle}</h2>
          <p className="mt-2 text-sm leading-6 text-ink-500">
            Released {result.resultReleasedAt ? new Date(result.resultReleasedAt).toLocaleString() : "after evaluation"}.
          </p>
        </div>

        <div
          className={`rounded-full px-4 py-2 text-sm font-semibold ${
            result.passed ? "bg-success-50 text-success-500" : "bg-danger-50 text-danger-500"
          }`}
        >
          {result.passed ? "Passed" : "Failed"}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Metric label="Score" value={formatMarks(result.obtainedMarks, result.totalMarks)} />
        <Metric label="Percentage" value={formatPercentage(result.percentage)} />
        <Metric label="Attempt" value={`#${result.attemptId}`} />
        <Metric label="Grade" value={result.grade || "—"} />
        <Metric
          label="Submitted At"
          value={result.submittedAt ? new Date(result.submittedAt).toLocaleString() : "—"}
        />
        <Metric
          label="Time Taken"
          value={
            typeof result.timeTakenSeconds === "number"
              ? `${Math.floor(result.timeTakenSeconds / 60)}m ${result.timeTakenSeconds % 60}s`
              : "—"
          }
        />
      </div>

      {result.feedback ? (
        <div className="rounded-[24px] border border-ink-100 bg-white/70 px-5 py-4 text-sm leading-6 text-ink-600">
          {result.feedback}
        </div>
      ) : null}
    </Card>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[24px] border border-ink-100 bg-white/70 px-4 py-4">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ink-400">{label}</p>
      <p className="mt-2 text-xl font-semibold text-ink-900">{value}</p>
    </div>
  );
}
