"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowLeft } from "lucide-react";

import { StudentContentList } from "@/features/content/components/student-content-list";
import { useStudentAssignmentsQuery } from "@/features/content/hooks/use-content-selectors";
import { useStudentBatchContent } from "@/features/content/hooks/use-student-content";
import type { StudentContentFilter } from "@/features/content/types/content";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { InlineError } from "@/components/ui/inline-error";
import { PageHeader } from "@/components/ui/page-header";
import { APP_ROUTES } from "@/lib/constants/routes";

export function StudentBatchContentPage({ batchId }: { batchId: number }) {
  const [activeFilter, setActiveFilter] = useState<StudentContentFilter>("ALL");
  const assignmentsQuery = useStudentAssignmentsQuery();
  const contentQuery = useStudentBatchContent({
    batchId,
    page: 1,
    pageSize: 100,
    contentType: activeFilter,
  });
  const selectedBatch = assignmentsQuery.data?.batches.find((batch) => batch.id === batchId);
  const sortedItems = useMemo(
    () =>
      [...(contentQuery.data?.items ?? [])]
        .filter((item) => activeFilter === "ALL" || item.type === activeFilter)
        .sort((left, right) => {
        if (left.orderIndex !== right.orderIndex) {
          return left.orderIndex - right.orderIndex;
        }

        return left.title.localeCompare(right.title);
        }),
    [activeFilter, contentQuery.data?.items],
  );

  if (!assignmentsQuery.isLoading && !selectedBatch) {
    return (
      <Card className="space-y-4">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-ocean-600">Student content</p>
        <h1 className="font-display text-4xl text-ink-900">Batch unavailable</h1>
        <InlineError message="This batch is not currently available in your learner workspace." />
        <Link href={APP_ROUTES.studentCourses}>
          <Button type="button" variant="outline">
            <ArrowLeft className="size-4" />
            Back to courses
          </Button>
        </Link>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        action={
          <Link href={APP_ROUTES.studentCourses}>
            <Button type="button" variant="outline">
              <ArrowLeft className="size-4" />
              Back to courses
            </Button>
          </Link>
        }
        description="Browse published videos, images, and documents for this batch. Content remains protected until the backend grants short-lived access."
        eyebrow="Student workspace"
        title={selectedBatch ? `${selectedBatch.name} content` : "Batch content"}
      />

      {assignmentsQuery.isError ? <InlineError message="Unable to load your assigned batches right now." /> : null}
      {contentQuery.isError ? <InlineError message="Unable to load published content for this batch right now." /> : null}

      {selectedBatch ? (
        <Card className="grid gap-4 sm:grid-cols-3">
          <SummaryItem label="Course" value={selectedBatch.course.title} />
          <SummaryItem label="Category" value={selectedBatch.course.category} />
          <SummaryItem label="Published items" value={String(contentQuery.data?.meta.total ?? 0)} />
        </Card>
      ) : null}

      <StudentContentList
        activeFilter={activeFilter}
        buildHref={(item) => APP_ROUTES.studentContentDetail(item.id)}
        isLoading={contentQuery.isLoading}
        items={sortedItems}
        onFilterChange={setActiveFilter}
      />
    </div>
  );
}

function SummaryItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[24px] border border-ink-100 bg-white/70 px-5 py-5">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ink-400">{label}</p>
      <p className="mt-3 text-lg font-semibold text-ink-900">{value}</p>
    </div>
  );
}
