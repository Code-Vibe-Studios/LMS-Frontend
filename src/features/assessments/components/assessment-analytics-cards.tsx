"use client";

import { CheckCheck, ClipboardList, Clock3, FileSpreadsheet, Medal, TrendingUp } from "lucide-react";

import { Card } from "@/components/ui/card";
import type { AssessmentAnalyticsSummary } from "@/features/assessments/types/assessment";
import { formatPercentage } from "@/features/assessments/utils/assessment-format";

const cards = [
  {
    key: "totalAssessments",
    label: "Total assessments",
    icon: ClipboardList,
  },
  {
    key: "publishedAssessments",
    label: "Published",
    icon: FileSpreadsheet,
  },
  {
    key: "activeAssessments",
    label: "Active",
    icon: Clock3,
  },
  {
    key: "pendingEvaluationCount",
    label: "Pending evaluation",
    icon: Medal,
  },
  {
    key: "evaluatedCount",
    label: "Evaluated",
    icon: CheckCheck,
  },
  {
    key: "averageScore",
    label: "Average score",
    icon: TrendingUp,
  },
] as const;

export function AssessmentAnalyticsCards({ summary }: { summary: AssessmentAnalyticsSummary }) {
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-6">
      {cards.map((card) => {
        const Icon = card.icon;
        const rawValue = summary[card.key];
        const displayValue =
          card.key === "averageScore" ? formatPercentage(typeof rawValue === "number" ? rawValue : null) : String(rawValue ?? 0);

        return (
          <Card className="space-y-3" key={card.key}>
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-ocean-600">{card.label}</p>
              <div className="rounded-full bg-ocean-100 p-2 text-ocean-600">
                <Icon className="size-4" />
              </div>
            </div>
            <p className="font-display text-4xl text-ink-900">{displayValue}</p>
          </Card>
        );
      })}
    </div>
  );
}
