"use client";

import { StatusPill } from "@/components/ui/status-pill";
import type { AssessmentType } from "@/features/assessments/types/assessment";
import { formatAssessmentType } from "@/features/assessments/utils/assessment-format";

export function AssessmentTypeBadge({ type }: { type: AssessmentType }) {
  const tone =
    type === "EXAM" ? "danger" : type === "GRADED" ? "info" : type === "QUIZ" ? "warning" : "neutral";

  return <StatusPill label={formatAssessmentType(type)} tone={tone} />;
}
