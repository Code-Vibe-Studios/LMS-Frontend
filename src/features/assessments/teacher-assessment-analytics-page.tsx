"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import {
  useTeacherAssessment,
  useTeacherAssessmentAnalytics,
} from "@/features/assessments/hooks/use-assessments";
import { formatMarks, formatPercentage } from "@/features/assessments/utils/assessment-format";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { InlineError } from "@/components/ui/inline-error";
import { PageHeader } from "@/components/ui/page-header";
import { APP_ROUTES } from "@/lib/constants/routes";

const chartPalette = ["#0f766e", "#2563eb", "#dc2626"];

export function TeacherAssessmentAnalyticsPage({ assessmentId }: { assessmentId: number }) {
  const assessmentQuery = useTeacherAssessment(assessmentId);
  const analyticsQuery = useTeacherAssessmentAnalytics(assessmentId);
  const assessment = assessmentQuery.data;
  const analytics = analyticsQuery.data;

  if ((assessmentQuery.isLoading && !assessment) || (analyticsQuery.isLoading && !analytics)) {
    return (
      <div className="space-y-6">
        <div className="h-32 animate-pulse rounded-[32px] bg-ink-50" />
        <div className="h-72 animate-pulse rounded-[32px] bg-ink-50" />
        <div className="h-96 animate-pulse rounded-[32px] bg-ink-50" />
      </div>
    );
  }

  if (assessmentQuery.isError || analyticsQuery.isError || !assessment || !analytics) {
    return (
      <Card className="space-y-4">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-ocean-600">Teacher analytics</p>
        <h1 className="font-display text-4xl text-ink-900">Analytics unavailable</h1>
        <InlineError message="We couldn't load this assessment analytics report right now." />
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        action={
          <Link href={APP_ROUTES.teacherAssessmentDetail(assessment.id)}>
            <Button type="button" variant="outline">
              <ArrowLeft className="size-4" />
              Back to assessment
            </Button>
          </Link>
        }
        description="Track participation, evaluation progress, and question-level performance for this assessment."
        eyebrow="Teacher workspace"
        title={`${assessment.title} analytics`}
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Assigned students" value={String(analytics.totalAssignedStudents)} />
        <MetricCard label="Attempted" value={String(analytics.totalAttempted)} />
        <MetricCard label="Submitted" value={String(analytics.totalSubmitted)} />
        <MetricCard label="Pending evaluations" value={String(analytics.pendingEvaluations)} />
        <MetricCard label="Average score" value={formatMarks(analytics.averageScore, assessment.totalMarks)} />
        <MetricCard label="Pass rate" value={formatPercentage(analytics.passPercentage)} />
        <MetricCard label="Highest score" value={formatMarks(analytics.highestScore, assessment.totalMarks)} />
        <MetricCard label="Lowest score" value={formatMarks(analytics.lowestScore, assessment.totalMarks)} />
      </div>

      <Card className="space-y-4">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-ocean-600">Question-wise difficulty</p>
        {!analytics.questionWiseDifficulty.length ? (
          <EmptyState
            description="Question-level trends will appear after students submit attempts."
            title="No question analytics yet"
          />
        ) : (
          <div className="h-[360px] w-full">
            <ResponsiveContainer height="100%" width="100%">
              <BarChart
                data={analytics.questionWiseDifficulty.map((question, index) => ({
                  ...question,
                  label: `Q${index + 1}`,
                }))}
              >
                <CartesianGrid strokeDasharray="4 4" />
                <XAxis dataKey="label" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Legend />
                <Bar dataKey="correctCount" fill={chartPalette[0]} name="Correct" />
                <Bar dataKey="incorrectCount" fill={chartPalette[2]} name="Incorrect" />
                <Bar dataKey="skippedCount" fill={chartPalette[1]} name="Skipped" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </Card>

      <Card className="space-y-4">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-ocean-600">Student performance</p>
        {!analytics.studentPerformance.length ? (
          <EmptyState
            description="Performance rows will appear once attempts are submitted."
            title="No student attempts yet"
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full border-collapse text-sm">
              <thead>
                <tr className="border-b border-ink-100 text-left text-ink-500">
                  <th className="py-3 pr-4 font-semibold">Student</th>
                  <th className="py-3 pr-4 font-semibold">Status</th>
                  <th className="py-3 pr-4 font-semibold">Score</th>
                  <th className="py-3 pr-4 font-semibold">Percentage</th>
                  <th className="py-3 pr-4 font-semibold">Pass/Fail</th>
                  <th className="py-3 font-semibold">Submitted At</th>
                </tr>
              </thead>
              <tbody>
                {analytics.studentPerformance.map((row) => (
                  <tr className="border-b border-ink-100/80 text-ink-700" key={row.attemptId}>
                    <td className="py-3 pr-4">
                      <p className="font-medium">{row.studentName}</p>
                      <p className="text-xs text-ink-500">{row.studentEmail || "—"}</p>
                    </td>
                    <td className="py-3 pr-4">{row.status.replaceAll("_", " ")}</td>
                    <td className="py-3 pr-4">
                      {typeof row.score === "number" ? formatMarks(row.score, row.totalMarks) : "—"}
                    </td>
                    <td className="py-3 pr-4">
                      {typeof row.percentage === "number" ? formatPercentage(row.percentage) : "—"}
                    </td>
                    <td className="py-3 pr-4">
                      {typeof row.passed === "boolean" ? (row.passed ? "Pass" : "Fail") : "—"}
                    </td>
                    <td className="py-3">{row.submittedAt ? new Date(row.submittedAt).toLocaleString() : "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}

function MetricCard({ label, value }: { label: string; value: string }) {
  return (
    <Card className="space-y-2">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ink-400">{label}</p>
      <p className="text-2xl font-semibold text-ink-900">{value}</p>
    </Card>
  );
}
