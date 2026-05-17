"use client";

import Link from "next/link";
import { useDeferredValue, useEffect, useMemo, useState } from "react";
import { Eye } from "lucide-react";

import { AssessmentAnalyticsCards } from "@/features/assessments/components/assessment-analytics-cards";
import { AssessmentFilters } from "@/features/assessments/components/assessment-filters";
import { AssessmentStatusBadge } from "@/features/assessments/components/assessment-status-badge";
import { AssessmentTypeBadge } from "@/features/assessments/components/assessment-type-badge";
import {
  useInstituteAssessmentAnalytics,
  useInstituteAssessments,
} from "@/features/assessments/hooks/use-assessments";
import type { AssessmentType } from "@/features/assessments/types/assessment";
import { formatAssessmentWindow } from "@/features/assessments/utils/assessment-format";
import { useBatchesQuery } from "@/hooks/use-batches";
import { useCourseOptionsQuery } from "@/hooks/use-courses";
import { useTeacherOptionsQuery } from "@/hooks/use-teachers";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { InlineError } from "@/components/ui/inline-error";
import { PageHeader } from "@/components/ui/page-header";
import { PaginationControls } from "@/components/ui/pagination-controls";
import { APP_ROUTES } from "@/lib/constants/routes";

export function InstituteAdminAssessmentsPage() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<"ALL" | "DRAFT" | "PUBLISHED" | "CLOSED" | "ARCHIVED">("ALL");
  const [type, setType] = useState<AssessmentType | "ALL">("ALL");
  const [courseId, setCourseId] = useState("");
  const [batchId, setBatchId] = useState("");
  const [teacherId, setTeacherId] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [page, setPage] = useState(1);
  const deferredSearch = useDeferredValue(search);

  useEffect(() => {
    setPage(1);
  }, [batchId, courseId, dateFrom, dateTo, deferredSearch, status, teacherId, type]);

  const coursesQuery = useCourseOptionsQuery();
  const batchesQuery = useBatchesQuery();
  const teachersQuery = useTeacherOptionsQuery();
  const filters = useMemo(
    () => ({
      page,
      pageSize: 10,
      search: deferredSearch.trim() || undefined,
      status,
      type,
      courseId: courseId || undefined,
      batchId: batchId || undefined,
      teacherId: teacherId || undefined,
      dateFrom: dateFrom || undefined,
      dateTo: dateTo || undefined,
    }),
    [batchId, courseId, dateFrom, dateTo, deferredSearch, page, status, teacherId, type],
  );

  const analyticsQuery = useInstituteAssessmentAnalytics(filters);
  const assessmentsQuery = useInstituteAssessments(filters);

  const courseOptions = (coursesQuery.data ?? []).map((course) => ({
    value: String(course.value),
    label: course.label,
    description: course.description,
  }));
  const batchOptions = (batchesQuery.data ?? [])
    .filter((batch) => (courseId ? String(batch.course.id) === courseId : true))
    .map((batch) => ({
      value: String(batch.id),
      label: `${batch.name} • ${batch.course.title}`,
      description: batch.course.title,
      courseId: String(batch.course.id),
    }));
  const teacherOptions = (teachersQuery.data ?? []).map((teacher) => ({
    value: String(teacher.value),
    label: teacher.label,
    description: teacher.description,
  }));

  return (
    <div className="space-y-6">
      <PageHeader
        description="Monitor institute-wide assessment delivery, evaluation throughput, and pass/fail performance across teachers and batches."
        eyebrow="Institute admin"
        title="Assessment reporting"
      />

      {analyticsQuery.isError ? <InlineError message="Unable to load assessment analytics right now." /> : null}
      {assessmentsQuery.isError ? <InlineError message="Unable to load the institute assessment table right now." /> : null}

      {analyticsQuery.data ? <AssessmentAnalyticsCards summary={analyticsQuery.data} /> : null}

      <AssessmentFilters
        batchId={batchId}
        batchOptions={batchOptions}
        courseId={courseId}
        courseOptions={courseOptions}
        search={search}
        status={status}
        teacherId={teacherId}
        teacherOptions={teacherOptions}
        type={type}
        dateFrom={dateFrom}
        dateTo={dateTo}
        onBatchChange={setBatchId}
        onCourseChange={setCourseId}
        onDateFromChange={setDateFrom}
        onDateToChange={setDateTo}
        onSearchChange={setSearch}
        onStatusChange={setStatus}
        onTeacherChange={setTeacherId}
        onTypeChange={setType}
      />

      <Card className="space-y-4">
        {!assessmentsQuery.isLoading && !(assessmentsQuery.data?.items.length ?? 0) ? (
          <EmptyState
            description={
              search || courseId || batchId || teacherId || status !== "ALL" || type !== "ALL"
                ? "Try clearing one or more filters to widen the institute report."
                : "Assessments created by teachers in this institute will appear here."
            }
            title={search || courseId || batchId || teacherId || status !== "ALL" || type !== "ALL" ? "No assessments found" : "No assessments yet"}
          />
        ) : (
          <div className="space-y-4">
            {(assessmentsQuery.data?.items ?? []).map((assessment) => (
              <div className="rounded-[24px] border border-ink-100 bg-white/75 p-5" key={assessment.id}>
                <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-3">
                      <AssessmentStatusBadge status={assessment.status} />
                      <AssessmentTypeBadge type={assessment.type} />
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold text-ink-900">{assessment.title}</h3>
                      <p className="mt-2 text-sm leading-6 text-ink-500">
                        {assessment.teacher?.fullName ?? "Teacher"} • {assessment.course.title} • {assessment.batch.name}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-4 text-sm text-ink-500">
                      <span>Window: {formatAssessmentWindow(assessment.startAt, assessment.endAt)}</span>
                      <span>Submissions: {assessment.submissionCount}</span>
                      <span>Pending evaluation: {assessment.pendingEvaluationCount}</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <Link href={APP_ROUTES.teacherAssessmentDetail(assessment.id)}>
                      <Button type="button" variant="outline">
                        <Eye className="size-4" />
                        Open
                      </Button>
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {(assessmentsQuery.data?.meta.total ?? 0) > 0 ? (
          <PaginationControls
            page={assessmentsQuery.data?.meta.page ?? page}
            totalItems={assessmentsQuery.data?.meta.total ?? 0}
            totalPages={assessmentsQuery.data?.meta.totalPages ?? 1}
            onPageChange={setPage}
          />
        ) : null}
      </Card>
    </div>
  );
}
