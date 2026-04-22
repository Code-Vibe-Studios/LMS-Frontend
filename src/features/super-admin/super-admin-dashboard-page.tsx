"use client";

import Link from "next/link";
import { Building2, PlusCircle, ShieldPlus } from "lucide-react";

import { MetricCard } from "@/components/dashboard/metric-card";
import { Card } from "@/components/ui/card";
import { InlineError } from "@/components/ui/inline-error";
import { PageHeader } from "@/components/ui/page-header";
import { APP_ROUTES } from "@/lib/constants/routes";
import { useSuperAdminDashboardQuery } from "@/features/super-admin/hooks/use-super-admin";

const quickActions = [
  {
    title: "Institute directory",
    description: "Review every tenant, inspect status, and drill into institute details.",
    href: APP_ROUTES.superAdminInstitutes,
    icon: Building2,
  },
  {
    title: "Create institute",
    description: "Register a new institute and make it available to the LMS platform.",
    href: APP_ROUTES.superAdminInstituteCreate,
    icon: PlusCircle,
  },
  {
    title: "Provision institute admin",
    description: "Create the first institute-level admin account for a tenant.",
    href: APP_ROUTES.superAdminInstituteAdminCreate,
    icon: ShieldPlus,
  },
];

export function SuperAdminDashboardPage() {
  const dashboardQuery = useSuperAdminDashboardQuery();

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Super Admin"
        title="Platform command center"
        description="Monitor institute footprint and jump directly into the actions that grow or maintain the LMS."
      />

      {dashboardQuery.isError ? <InlineError message="Unable to load the super admin dashboard right now." /> : null}

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {(dashboardQuery.data?.metrics ?? []).map((metric) => (
          <MetricCard key={metric.label} label={metric.label} trend={metric.trend} value={metric.value} />
        ))}
      </section>

      <section className="grid gap-4 xl:grid-cols-3">
        {quickActions.map((action) => {
          const Icon = action.icon;

          return (
            <Link
              className="surface-card rounded-[28px] border border-white/60 p-6 transition hover:-translate-y-0.5 hover:border-ocean-200"
              href={action.href}
              key={action.href}
            >
              <div className="inline-flex rounded-full bg-ocean-100 p-3 text-ocean-600">
                <Icon className="size-5" />
              </div>
              <p className="mt-4 font-display text-2xl text-ink-900">{action.title}</p>
              <p className="mt-2 text-sm leading-6 text-ink-500">{action.description}</p>
            </Link>
          );
        })}
      </section>

      <Card className="bg-white/88">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-ocean-600">What you can do here</p>
        <h2 className="mt-3 font-display text-3xl text-ink-900">Institute operations</h2>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-ink-500">
          The super admin workspace is responsible for registering institutes, reviewing their status, and creating
          institute administrator access. Open the institute directory to manage tenants, or start with a fresh
          institute if you are onboarding a new customer.
        </p>
      </Card>
    </div>
  );
}
