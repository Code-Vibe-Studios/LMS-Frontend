"use client";

import { MetricCard } from "@/components/dashboard/metric-card";
import { DataTable } from "@/components/data-table/data-table";
import { InlineError } from "@/components/ui/inline-error";
import { PageHeader } from "@/components/ui/page-header";
import { StatusPill } from "@/components/ui/status-pill";
import { useStudentDashboardQuery } from "@/hooks/use-admin-dashboard";
import { formatDate } from "@/lib/utils/format";

export function StudentDashboardPage() {
  const dashboardQuery = useStudentDashboardQuery();
  const summary = dashboardQuery.data;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Student"
        title="Your learning dashboard"
        description="See the courses and batches assigned to your learner account in one clean workspace."
      />

      {dashboardQuery.isError ? <InlineError message="Unable to load your student dashboard right now." /> : null}

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {(summary?.metrics ?? []).map((metric) => (
          <MetricCard key={metric.label} label={metric.label} trend={metric.trend} value={metric.value} />
        ))}
      </section>

      <section className="grid gap-6 xl:grid-cols-2">
        <DataTable
          columns={[
            {
              key: "course",
              header: "Course",
              cell: (course) => <p className="font-semibold text-ink-900">{course.title}</p>,
            },
            {
              key: "category",
              header: "Category",
              cell: (course) => course.category,
            },
            {
              key: "status",
              header: "State",
              cell: (course) => (
                <StatusPill
                  label={course.status === "PUBLISHED" ? "Published" : "Draft"}
                  tone={course.status === "PUBLISHED" ? "success" : "warning"}
                />
              ),
            },
          ]}
          description="Courses currently assigned to you through your batches."
          emptyDescription="Assigned courses will appear here after your institute links them to your batches."
          emptyTitle="No assigned courses yet"
          isLoading={dashboardQuery.isLoading}
          rows={summary?.assignedCourses ?? []}
          title="Assigned courses"
        />

        <DataTable
          columns={[
            {
              key: "batch",
              header: "Batch",
              cell: (batch) => <p className="font-semibold text-ink-900">{batch.name}</p>,
            },
            {
              key: "course",
              header: "Course",
              cell: (batch) => batch.course.title,
            },
            {
              key: "window",
              header: "Date window",
              cell: (batch) => `${formatDate(batch.startDate)} to ${formatDate(batch.endDate)}`,
            },
            {
              key: "status",
              header: "Status",
              cell: (batch) => (
                <StatusPill label={batch.status} tone={batch.status === "ACTIVE" ? "success" : "neutral"} />
              ),
            },
          ]}
          description="Cohorts attached to your enrollment."
          emptyDescription="Assigned batches will appear here once your learner profile is linked."
          emptyTitle="No assigned batches yet"
          isLoading={dashboardQuery.isLoading}
          rows={summary?.assignedBatches ?? []}
          title="Assigned batches"
        />
      </section>
    </div>
  );
}
