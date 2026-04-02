"use client";

import Link from "next/link";
import { Building2, CircleCheckBig, ShieldBan, UserCog } from "lucide-react";

import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useSuperAdminDashboardQuery } from "@/features/super-admin/dashboard/api/use-super-admin-dashboard-query";

export function SuperAdminDashboardOverview() {
  const dashboardQuery = useSuperAdminDashboardQuery();

  if (dashboardQuery.isLoading) {
    return <LoadingState title="Loading dashboard" description="Fetching the latest organization summary." />;
  }

  if (dashboardQuery.isError) {
    return (
      <ErrorState
        description="We could not load the super admin dashboard right now."
        onAction={() => dashboardQuery.refetch()}
      />
    );
  }

  const summary = dashboardQuery.data;

  if (!summary) {
    return <LoadingState title="Loading dashboard" description="Fetching the latest organization summary." />;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Super Admin Dashboard"
        description="Monitor institute onboarding progress and manage foundational Phase 1 operations."
        actions={
          <>
            <Button asChild variant="outline">
              <Link href="/super-admin/institutes">View institutes</Link>
            </Button>
            <Button asChild>
              <Link href="/super-admin/institutes/create">Create institute</Link>
            </Button>
          </>
        }
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard
          description="Institutes registered on the platform."
          icon={Building2}
          title="Total Institutes"
          value={summary.totalInstitutes}
        />
        <StatCard
          description="Institutes currently enabled for platform access."
          icon={CircleCheckBig}
          title="Active Institutes"
          value={summary.activeInstitutes}
        />
        <StatCard
          description="Institutes currently disabled or awaiting activation."
          icon={ShieldBan}
          title="Inactive Institutes"
          value={summary.inactiveInstitutes}
        />
        <StatCard
          description="Institute admin accounts provisioned by super admin."
          icon={UserCog}
          title="Institute Admins"
          value={summary.totalInstituteAdmins}
        />
      </div>

      <Card className="bg-white/88">
        <CardHeader>
          <CardTitle>Operational focus</CardTitle>
          <CardDescription>
            Phase 1 is centered on secure access, institute setup, and role-scoped administration.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3 md:flex-row">
          <Button asChild variant="outline">
            <Link href="/super-admin/institutes">Review institute directory</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/super-admin/institute-admins/create">Provision institute admin</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
