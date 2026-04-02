"use client";

import { BookOpen, Layers3, Users } from "lucide-react";

import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { StatusBadge } from "@/components/shared/status-badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useInstituteAdminDashboardQuery } from "@/features/institute-admin/dashboard/api/use-institute-admin-dashboard-query";

export function InstituteAdminDashboardOverview() {
  const dashboardQuery = useInstituteAdminDashboardQuery();

  if (dashboardQuery.isLoading) {
    return <LoadingState title="Loading dashboard" description="Fetching your institute dashboard." />;
  }

  if (dashboardQuery.isError) {
    return (
      <ErrorState
        description="We could not load your institute dashboard right now."
        onAction={() => dashboardQuery.refetch()}
      />
    );
  }

  const dashboard = dashboardQuery.data;

  if (!dashboard) {
    return <LoadingState title="Loading dashboard" description="Fetching your institute dashboard." />;
  }

  const { user, institute, summary } = dashboard;

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome, ${user.firstName}`}
        description="This dashboard shows the institute context and Phase 1 readiness metrics available to your role."
      />

      <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <Card className="bg-white/90">
          <CardHeader>
            <CardTitle>Institute access</CardTitle>
            <CardDescription>Your workspace is limited to your assigned institute.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-5 md:grid-cols-2">
            {institute ? (
              <>
                <div className="space-y-1">
                  <p className="text-sm font-medium text-muted-foreground">Institute</p>
                  <p className="font-semibold">{institute.name}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-medium text-muted-foreground">Status</p>
                  <StatusBadge status={institute.status} />
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-medium text-muted-foreground">Code</p>
                  <p className="font-medium">{institute.code}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-medium text-muted-foreground">Contact email</p>
                  <p className="font-medium">{institute.email}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-medium text-muted-foreground">Contact phone</p>
                  <p className="font-medium">{institute.phone}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-medium text-muted-foreground">Address</p>
                  <p className="font-medium">{institute.address}</p>
                </div>
              </>
            ) : (
              <div className="space-y-1 md:col-span-2">
                <p className="text-sm font-medium text-muted-foreground">Institute</p>
                <p className="font-medium">No institute information was returned for this account.</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="bg-white/90">
          <CardHeader>
            <CardTitle>Signed-in user</CardTitle>
            <CardDescription>Your current role and assigned account information.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1">
              <p className="text-sm font-medium text-muted-foreground">Name</p>
              <p className="font-semibold">
                {user.firstName} {user.lastName}
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-sm font-medium text-muted-foreground">Email</p>
              <p className="font-medium">{user.email}</p>
            </div>
            <div className="space-y-1">
              <p className="text-sm font-medium text-muted-foreground">Phone</p>
              <p className="font-medium">{user.phone}</p>
            </div>
            <div className="space-y-1">
              <p className="text-sm font-medium text-muted-foreground">Role</p>
              <p className="font-medium">{user.role}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard
          description="Teachers will appear here once the next phase is enabled."
          icon={Users}
          title="Teachers"
          value={summary.teachersCount}
        />
        <StatCard
          description="Students onboarded to this institute."
          icon={Users}
          title="Students"
          value={summary.studentsCount}
        />
        <StatCard
          description="Courses configured for this institute."
          icon={BookOpen}
          title="Courses"
          value={summary.coursesCount}
        />
        <StatCard
          description="Batches assigned to the institute."
          icon={Layers3}
          title="Batches"
          value={summary.batchesCount}
        />
      </div>
    </div>
  );
}
