"use client";

import { MetricCard } from "@/components/dashboard/metric-card";
import { DataTable } from "@/components/data-table/data-table";
import { InlineError } from "@/components/ui/inline-error";
import { PageHeader } from "@/components/ui/page-header";
import { StatusPill } from "@/components/ui/status-pill";
import { useTeacherDashboardQuery } from "@/hooks/use-admin-dashboard";
import { formatDate } from "@/lib/utils/format";

export function TeacherDashboardPage() {
  const dashboardQuery = useTeacherDashboardQuery();
  const summary = dashboardQuery.data;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Teacher"
        title="Your assigned batches"
        description="Keep a focused view of the cohorts currently attached to your teaching responsibilities."
      />

      {dashboardQuery.isError ? <InlineError message="Unable to load your teaching dashboard right now." /> : null}

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {(summary?.metrics ?? []).map((metric) => (
          <MetricCard key={metric.label} label={metric.label} trend={metric.trend} value={metric.value} />
        ))}
      </section>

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
            key: "students",
            header: "Students",
            cell: (batch) => `${batch.assignedStudentsCount}`,
          },
          {
            key: "status",
            header: "Status",
            cell: (batch) => (
              <StatusPill label={batch.status} tone={batch.status === "ACTIVE" ? "success" : "neutral"} />
            ),
          },
        ]}
        description="All active and upcoming batches currently mapped to your account."
        emptyDescription="Assigned batches will appear here when your institute links them to your profile."
        emptyTitle="No assigned batches yet"
        isLoading={dashboardQuery.isLoading}
        rows={summary?.assignedBatches ?? []}
        title="Assigned batches"
      />
    </div>
  );
}
