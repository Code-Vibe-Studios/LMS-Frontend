"use client";

import Link from "next/link";
import { useDeferredValue, useEffect, useMemo, useState } from "react";

import { AssessmentFilters } from "@/features/assessments/components/assessment-filters";
import { AssessmentStatusBadge } from "@/features/assessments/components/assessment-status-badge";
import { AssessmentTypeBadge } from "@/features/assessments/components/assessment-type-badge";
import { SubmissionStatusPill } from "@/features/assessments/components/submission-status-pill";
import { useStudentAssessments } from "@/features/assessments/hooks/use-assessments";
import type { AssessmentSummary } from "@/features/assessments/types/assessment";
import { formatAssessmentWindow } from "@/features/assessments/utils/assessment-format";
import { useStudentAssignmentsQuery } from "@/features/content/hooks/use-content-selectors";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { InlineError } from "@/components/ui/inline-error";
import { PageHeader } from "@/components/ui/page-header";
import { APP_ROUTES } from "@/lib/constants/routes";

export function StudentAssessmentsPage() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<"ALL" | "DRAFT" | "PUBLISHED" | "CLOSED" | "ARCHIVED">("ALL");
  const [courseId, setCourseId] = useState("");
  const [batchId, setBatchId] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const deferredSearch = useDeferredValue(search);

  useEffect(() => {
    if (!batchId) {
      return;
    }
  }, [batchId]);

  const assignmentsQuery = useStudentAssignmentsQuery();
  const assessmentsQuery = useStudentAssessments({
    page: 1,
    pageSize: 100,
    search: deferredSearch.trim() || undefined,
    status,
    courseId: courseId || undefined,
    batchId: batchId || undefined,
    dateFrom: dateFrom || undefined,
    dateTo: dateTo || undefined,
  });

  const courseOptions = (assignmentsQuery.data?.courses ?? []).map((item) => ({
    value: String(item.course.id),
    label: item.course.title,
    description: item.course.category,
  }));
  const batchOptions = (assignmentsQuery.data?.batches ?? [])
    .filter((batch) => (courseId ? String(batch.course.id) === courseId : true))
    .map((batch) => ({
      value: String(batch.id),
      label: `${batch.name} • ${batch.course.title}`,
      description: batch.course.title,
      courseId: String(batch.course.id),
    }));

  const categorized = useMemo(() => {
    const now = Date.now();
    const items = assessmentsQuery.data?.items ?? [];

    return {
      available: items.filter((assessment) => {
        const start = new Date(assessment.startAt).getTime();
        const end = new Date(assessment.endAt).getTime();
        return end >= now && start <= now && assessment.status === "PUBLISHED";
      }),
      upcoming: items.filter((assessment) => new Date(assessment.startAt).getTime() > now),
      missed: items.filter((assessment) => {
        const end = new Date(assessment.endAt).getTime();
        return (
          end < now &&
          assessment.status === "PUBLISHED" &&
          ["NOT_STARTED", "IN_PROGRESS"].includes(assessment.studentState ?? "NOT_STARTED")
        );
      }),
      completed: items.filter((assessment) => {
        const end = new Date(assessment.endAt).getTime();
        const isMissed =
          end < now &&
          assessment.status === "PUBLISHED" &&
          ["NOT_STARTED", "IN_PROGRESS"].includes(assessment.studentState ?? "NOT_STARTED");

        if (isMissed) {
          return false;
        }

        return (
          end < now ||
          ["SUBMITTED", "AUTO_EVALUATED", "PENDING_EVALUATION", "MANUAL_EVALUATION_PENDING", "EVALUATED", "RESULT_RELEASED", "RESULT_PUBLISHED", "EXPIRED"].includes(
            assessment.studentState ?? "",
          )
        );
      }),
    };
  }, [assessmentsQuery.data?.items]);

  return (
    <div className="space-y-6">
      <PageHeader
        description="Track upcoming windows, continue active attempts, and check when results become available."
        eyebrow="Student workspace"
        title="Assessments"
      />

      {assignmentsQuery.isError ? <InlineError message="Unable to load your assigned courses and batches." /> : null}
      {assessmentsQuery.isError ? <InlineError message="Unable to load assessments right now." /> : null}

      <AssessmentFilters
        batchId={batchId}
        batchOptions={batchOptions}
        courseId={courseId}
        courseOptions={courseOptions}
        search={search}
        searchPlaceholder="Search by assessment title"
        status={status}
        dateFrom={dateFrom}
        dateTo={dateTo}
        onBatchChange={setBatchId}
        onCourseChange={setCourseId}
        onDateFromChange={setDateFrom}
        onDateToChange={setDateTo}
        onSearchChange={setSearch}
        onStatusChange={setStatus}
      />

      {!assessmentsQuery.isLoading &&
      !categorized.available.length &&
      !categorized.upcoming.length &&
      !categorized.missed.length &&
      !categorized.completed.length ? (
        <Card>
          <EmptyState
            description={
              search || courseId || batchId || status !== "ALL"
                ? "Try clearing filters to see more assigned assessments."
                : "Published assessments will appear here when your teachers schedule them for your assigned batches."
            }
            title={search || courseId || batchId || status !== "ALL" ? "No assessments found" : "No assessments assigned yet"}
          />
        </Card>
      ) : (
        <div className="space-y-6">
          <StudentAssessmentSection
            description="Assessments you can start now or continue within the active schedule window."
            items={categorized.available}
            title="Available now"
          />
          <StudentAssessmentSection
            description="Scheduled assessments that have not opened yet."
            items={categorized.upcoming}
            title="Upcoming"
          />
          <StudentAssessmentSection
            description="Assessments whose attempt window closed before you submitted."
            items={categorized.missed}
            title="Missed"
          />
          <StudentAssessmentSection
            description="Submitted, evaluated, and expired assessments stay here for reference."
            items={categorized.completed}
            title="Completed"
          />
        </div>
      )}
    </div>
  );
}

function StudentAssessmentSection({
  title,
  description,
  items,
}: {
  title: string;
  description: string;
  items: AssessmentSummary[];
}) {
  if (!items.length) {
    return null;
  }

  return (
    <section className="space-y-4">
      <div>
        <h2 className="font-display text-3xl text-ink-900">{title}</h2>
        <p className="mt-2 text-sm leading-6 text-ink-500">{description}</p>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        {items.map((assessment) => (
          <Card className="space-y-4" key={assessment.id}>
            <div className="flex flex-wrap items-center gap-3">
              <AssessmentStatusBadge status={assessment.status} />
              <AssessmentTypeBadge type={assessment.type} />
              {assessment.studentState ? <SubmissionStatusPill status={assessment.studentState} /> : null}
            </div>
            <div>
              <h3 className="text-2xl font-semibold text-ink-900">{assessment.title}</h3>
              <p className="mt-2 text-sm leading-6 text-ink-500">
                {assessment.description || assessment.instructions || "Open the assessment for instructions and attempt rules."}
              </p>
            </div>
            <div className="grid gap-4 text-sm text-ink-500 md:grid-cols-2">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ink-400">Batch</p>
                <p className="mt-2 font-medium text-ink-800">{assessment.batch.name}</p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ink-400">Window</p>
                <p className="mt-2 font-medium text-ink-800">{formatAssessmentWindow(assessment.startAt, assessment.endAt)}</p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ink-400">Attempts left</p>
                <p className="mt-2 font-medium text-ink-800">
                  {typeof assessment.attemptsUsed === "number"
                    ? `${assessment.attemptsUsed}/${assessment.maxAttempts}`
                    : assessment.attemptsLeft ?? "—"}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ink-400">Results</p>
                <p className="mt-2 font-medium text-ink-800">
                  {assessment.resultAvailable ? "Available" : assessment.resultPublishMode.replaceAll("_", " ")}
                </p>
              </div>
            </div>
            <Link
              href={
                assessment.canViewResult || assessment.resultAvailable
                  ? APP_ROUTES.studentAssessmentResult(assessment.id)
                  : assessment.canContinueAttempt
                    ? APP_ROUTES.studentAssessmentAttempt(assessment.id)
                    : APP_ROUTES.studentAssessmentDetail(assessment.id)
              }
            >
              <Button type="button" variant="outline">
                {assessment.canViewResult || assessment.resultAvailable
                  ? "View result"
                  : assessment.canContinueAttempt
                    ? "Continue"
                    : assessment.canStartAttempt
                      ? "Start"
                      : "Open assessment"}
              </Button>
            </Link>
          </Card>
        ))}
      </div>
    </section>
  );
}
