"use client";

import Link from "next/link";

import { MetricCard } from "@/components/dashboard/metric-card";
import { DataTable } from "@/components/data-table/data-table";
import { InlineError } from "@/components/ui/inline-error";
import { PageHeader } from "@/components/ui/page-header";
import { StatusPill } from "@/components/ui/status-pill";
import { useAdminDashboardQuery } from "@/hooks/use-admin-dashboard";
import { APP_ROUTES } from "@/lib/constants/routes";
import { formatDate } from "@/lib/utils/format";
import { useAuthStore } from "@/store/auth-store";
import type { AdminDashboardSummary, Batch, Course } from "@/types/entities";

const quickLinks = [
  {
    title: "Teacher operations",
    description: "Create faculty profiles and toggle institute access in one place.",
    href: APP_ROUTES.teachers,
  },
  {
    title: "Student operations",
    description: "Onboard learners and keep student records current.",
    href: APP_ROUTES.students,
  },
  {
    title: "Course catalog",
    description: "Manage titles, categories, and publication state.",
    href: APP_ROUTES.courses,
  },
  {
    title: "Batch coordination",
    description: "Create batches and assign teachers or students after launch.",
    href: APP_ROUTES.batches,
  },
];

export function AdminDashboardPage() {
  const user = useAuthStore((state) => state.user);
  const summaryQuery = useAdminDashboardQuery(user?.role);
  const summary = summaryQuery.data;
  const isSuperAdmin = user?.role === "SUPER_ADMIN";
  const instituteSummary = !isSuperAdmin ? (summary as AdminDashboardSummary | undefined) : undefined;
  const recentBatches: Batch[] = instituteSummary?.recentBatches ?? [];
  const recentCourses: Course[] = instituteSummary?.recentCourses ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={isSuperAdmin ? "Super Admin" : "Institute Admin"}
        title={isSuperAdmin ? "Platform command center" : "Operational command for your LMS"}
        description={
          isSuperAdmin
            ? "Monitor institute footprint and administrator coverage across the LMS platform."
            : "Track faculty, students, course inventory, and live cohorts from one role-aware workspace."
        }
      />

      {summaryQuery.isError ? (
        <InlineError message={isSuperAdmin ? "Unable to load the super admin dashboard right now." : "Unable to load the admin dashboard summary right now."} />
      ) : null}

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {(summary?.metrics ?? []).map((metric) => (
          <MetricCard key={metric.label} label={metric.label} trend={metric.trend} value={metric.value} />
        ))}
      </section>

      {!isSuperAdmin ? (
        <>
          <section className="grid gap-4 xl:grid-cols-4">
            {quickLinks.map((link) => (
              <Link
                className="surface-card rounded-[28px] border border-white/60 p-6 transition hover:-translate-y-0.5 hover:border-ocean-200"
                href={link.href}
                key={link.href}
              >
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-ocean-600">Quick move</p>
                <p className="mt-3 font-display text-2xl text-ink-900">{link.title}</p>
                <p className="mt-2 text-sm leading-6 text-ink-500">{link.description}</p>
              </Link>
            ))}
          </section>

          <section className="grid gap-6 xl:grid-cols-2">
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
                  key: "assigned",
                  header: "Assignments",
                  cell: (batch) => `${batch.assignedTeachersCount} teachers • ${batch.assignedStudentsCount} students`,
                },
                {
                  key: "updated",
                  header: "Updated",
                  cell: (batch) => formatDate(batch.updatedAt ?? batch.createdAt),
                },
                {
                  key: "status",
                  header: "Status",
                  cell: (batch) => (
                    <StatusPill label={batch.status} tone={batch.status === "ACTIVE" ? "success" : "neutral"} />
                  ),
                },
              ]}
              description="The latest cohort activity across your institute."
              emptyDescription="Newly created batches will appear here as soon as the backend returns them."
              emptyTitle="No recent batches yet"
              isLoading={summaryQuery.isLoading}
              rows={recentBatches}
              title="Recent batches"
            />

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
                  key: "updated",
                  header: "Updated",
                  cell: (course) => formatDate(course.updatedAt ?? course.createdAt),
                },
                {
                  key: "status",
                  header: "Published",
                  cell: (course) => (
                    <StatusPill
                      label={course.status === "PUBLISHED" ? "Published" : "Draft"}
                      tone={course.status === "PUBLISHED" ? "success" : "warning"}
                    />
                  ),
                },
              ]}
              description="Fresh catalog changes and course publication state."
              emptyDescription="New or edited courses will appear here once the catalog API returns them."
              emptyTitle="No recent courses yet"
              isLoading={summaryQuery.isLoading}
              rows={recentCourses}
              title="Recent courses"
            />
          </section>
        </>
      ) : null}
    </div>
  );
}
