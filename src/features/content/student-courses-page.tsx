"use client";

import Link from "next/link";

import { useStudentAssignmentsQuery } from "@/features/content/hooks/use-content-selectors";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { InlineError } from "@/components/ui/inline-error";
import { PageHeader } from "@/components/ui/page-header";
import { APP_ROUTES } from "@/lib/constants/routes";

export function StudentCoursesPage() {
  const assignmentsQuery = useStudentAssignmentsQuery();

  return (
    <div className="space-y-6">
      <PageHeader
        description="Open each course or batch through the student workspace and access protected content only through backend-issued URLs."
        eyebrow="Student workspace"
        title="My courses"
      />

      {assignmentsQuery.isError ? <InlineError message="Unable to load your assigned courses right now." /> : null}

      {assignmentsQuery.isLoading ? (
        <div className="grid gap-4 lg:grid-cols-2">
          {Array.from({ length: 4 }).map((_, index) => (
            <div className="h-72 animate-pulse rounded-[32px] bg-ink-50" key={index} />
          ))}
        </div>
      ) : assignmentsQuery.data?.courses.length ? (
        <div className="grid gap-4 lg:grid-cols-2">
          {assignmentsQuery.data.courses.map((courseCard) => (
            <Card className="space-y-5" key={courseCard.course.id}>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-ocean-600">{courseCard.course.category}</p>
                <h2 className="mt-2 font-display text-3xl text-ink-900">{courseCard.course.title}</h2>
                <p className="mt-2 text-sm leading-6 text-ink-500">
                  {courseCard.batches.length} batch{courseCard.batches.length === 1 ? "" : "es"} currently mapped to this course for your account.
                </p>
              </div>

              <div className="space-y-3">
                {courseCard.batches.map((batch) => (
                  <Link className="block" href={APP_ROUTES.studentBatchContent(batch.id)} key={batch.id}>
                    <div className="rounded-[24px] border border-ink-100 bg-white/70 px-5 py-4 transition hover:border-ocean-200 hover:bg-ocean-50">
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <p className="font-semibold text-ink-900">{batch.name}</p>
                          <p className="mt-1 text-sm text-ink-500">
                            {batch.startDate && batch.endDate ? `${batch.startDate} to ${batch.endDate}` : "Batch schedule provided by backend"}
                          </p>
                        </div>
                        <span className="rounded-full bg-ocean-100 px-3 py-1 text-xs font-semibold text-ocean-600">Open content</span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <EmptyState
            title="No assigned courses yet"
            description="Your courses and batches will appear here once your learner profile is linked."
          />
        </Card>
      )}
    </div>
  );
}
