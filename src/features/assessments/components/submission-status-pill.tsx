"use client";

import { StatusPill } from "@/components/ui/status-pill";
import type { SubmissionStatus } from "@/features/assessments/types/assessment";
import { formatSubmissionStatus } from "@/features/assessments/utils/assessment-format";

export function SubmissionStatusPill({ status }: { status: SubmissionStatus }) {
  const tone =
    status === "RESULT_RELEASED" || status === "RESULT_PUBLISHED"
      ? "success"
      : status === "EVALUATED" || status === "AUTO_EVALUATED"
        ? "info"
        : status === "PENDING_EVALUATION" || status === "MANUAL_EVALUATION_PENDING" || status === "SUBMITTED"
          ? "warning"
          : status === "EXPIRED"
            ? "danger"
            : "neutral";

  return <StatusPill label={formatSubmissionStatus(status)} tone={tone} />;
}
