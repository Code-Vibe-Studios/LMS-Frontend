"use client";

import { StatusPill } from "@/components/ui/status-pill";
import type { AssessmentStatus } from "@/features/assessments/types/assessment";
import { formatAssessmentStatus } from "@/features/assessments/utils/assessment-format";

export function AssessmentStatusBadge({ status }: { status: AssessmentStatus }) {
  const tone =
    status === "PUBLISHED" ? "success" : status === "CLOSED" || status === "ARCHIVED" ? "neutral" : "warning";

  return <StatusPill label={formatAssessmentStatus(status)} tone={tone} />;
}
