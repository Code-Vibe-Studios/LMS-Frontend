"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { ConfirmActionDialog } from "@/components/shared/confirm-action-dialog";
import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { NotFoundState } from "@/components/shared/not-found-state";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { superAdminDashboardQueryKeys } from "@/features/super-admin/dashboard/api/dashboard.service";
import { useInstituteQuery } from "@/features/super-admin/institutes/api/use-institute-query";
import { instituteQueryKeys } from "@/features/super-admin/institutes/api/institutes.service";
import { useUpdateInstituteStatusMutation } from "@/features/super-admin/institutes/api/use-update-institute-status-mutation";
import { ApiClientError } from "@/lib/api/error";
import { formatDateTime } from "@/lib/utils/format";

interface InstituteDetailsViewProps {
  instituteId: string;
}

export function InstituteDetailsView({ instituteId }: InstituteDetailsViewProps) {
  const queryClient = useQueryClient();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const numericInstituteId = useMemo(() => Number(instituteId), [instituteId]);
  const isValidInstituteId = Number.isInteger(numericInstituteId) && numericInstituteId > 0;

  const instituteQuery = useInstituteQuery(numericInstituteId, isValidInstituteId);
  const updateStatusMutation = useUpdateInstituteStatusMutation();

  if (!isValidInstituteId) {
    return (
      <NotFoundState
        actionLabel="Back to institutes"
        description="The requested institute identifier is not valid."
        href="/super-admin/institutes"
        title="Institute not found"
      />
    );
  }

  if (instituteQuery.isLoading) {
    return <LoadingState title="Loading institute" description="Fetching institute details." />;
  }

  if (instituteQuery.isError) {
    if (instituteQuery.error instanceof ApiClientError && instituteQuery.error.status === 404) {
      return (
        <NotFoundState
          actionLabel="Back to institutes"
          description="The institute you requested does not exist or is no longer available."
          href="/super-admin/institutes"
          title="Institute not found"
        />
      );
    }

    return (
      <ErrorState
        description="We could not load this institute right now."
        onAction={() => instituteQuery.refetch()}
      />
    );
  }

  const institute = instituteQuery.data;

  if (!institute) {
    return <LoadingState title="Loading institute" description="Fetching institute details." />;
  }

  const handleStatusUpdate = async () => {
    const nextStatus = institute.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";

    try {
      await updateStatusMutation.mutateAsync({
        id: institute.id,
        payload: {
          status: nextStatus,
        },
      });

      await Promise.all([
        queryClient.invalidateQueries({ queryKey: instituteQueryKeys.all }),
        queryClient.invalidateQueries({ queryKey: superAdminDashboardQueryKeys.summary }),
      ]);

      toast.success(
        `${institute.name} has been ${nextStatus === "ACTIVE" ? "activated" : "deactivated"} successfully.`,
      );
      setIsDialogOpen(false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to update institute status.");
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={institute.name}
        description="Review institute metadata and operational status."
        actions={
          <>
            <Button asChild variant="outline">
              <Link href="/super-admin/institutes">Back to institutes</Link>
            </Button>
            <Button onClick={() => setIsDialogOpen(true)} variant={institute.status === "ACTIVE" ? "destructive" : "default"}>
              {institute.status === "ACTIVE" ? "Deactivate" : "Activate"} institute
            </Button>
          </>
        }
      />

      <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <Card className="bg-white/90">
          <CardHeader>
            <CardTitle>Institute overview</CardTitle>
            <CardDescription>Primary identity and contact information for this institute.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-5 md:grid-cols-2">
            <div className="space-y-1">
              <p className="text-sm font-medium text-muted-foreground">Institute code</p>
              <p className="font-semibold">{institute.code}</p>
            </div>
            <div className="space-y-1">
              <p className="text-sm font-medium text-muted-foreground">Status</p>
              <StatusBadge status={institute.status} />
            </div>
            <div className="space-y-1">
              <p className="text-sm font-medium text-muted-foreground">Email</p>
              <p className="font-medium">{institute.email}</p>
            </div>
            <div className="space-y-1">
              <p className="text-sm font-medium text-muted-foreground">Phone</p>
              <p className="font-medium">{institute.phone}</p>
            </div>
            <div className="space-y-1 md:col-span-2">
              <p className="text-sm font-medium text-muted-foreground">Address</p>
              <p className="font-medium">{institute.address}</p>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white/90">
          <CardHeader>
            <CardTitle>Audit details</CardTitle>
            <CardDescription>Platform timestamps and current access state.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="space-y-1">
              <p className="text-sm font-medium text-muted-foreground">Created at</p>
              <p className="font-medium">{formatDateTime(institute.createdAt)}</p>
            </div>
            <div className="space-y-1">
              <p className="text-sm font-medium text-muted-foreground">Updated at</p>
              <p className="font-medium">{formatDateTime(institute.updatedAt)}</p>
            </div>
            <div className="space-y-1">
              <p className="text-sm font-medium text-muted-foreground">Portal availability</p>
              <p className="text-sm leading-6 text-muted-foreground">
                {institute.status === "ACTIVE"
                  ? "This institute currently has active access to the LMS portal."
                  : "This institute is inactive and its administrative access is currently restricted."}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      <ConfirmActionDialog
        confirmLabel={institute.status === "ACTIVE" ? "Deactivate institute" : "Activate institute"}
        confirmVariant={institute.status === "ACTIVE" ? "destructive" : "default"}
        description={`This will ${
          institute.status === "ACTIVE" ? "disable" : "enable"
        } portal access for ${institute.name}.`}
        isLoading={updateStatusMutation.isPending}
        onConfirm={handleStatusUpdate}
        onOpenChange={setIsDialogOpen}
        open={isDialogOpen}
        title={institute.status === "ACTIVE" ? "Deactivate institute?" : "Activate institute?"}
      />
    </div>
  );
}
