"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { InlineError } from "@/components/ui/inline-error";
import { PageHeader } from "@/components/ui/page-header";
import { StatusPill } from "@/components/ui/status-pill";
import { SuperAdminConfirmDialog } from "@/features/super-admin/components/super-admin-confirm-dialog";
import { useInstituteQuery, useUpdateInstituteStatusMutation } from "@/features/super-admin/hooks/use-super-admin";
import { getApiErrorMessage } from "@/lib/api/client";
import { APP_ROUTES } from "@/lib/constants/routes";
import { formatDateTime } from "@/lib/utils/format";

export function SuperAdminInstituteDetailPage({ instituteId }: { instituteId: string }) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const numericInstituteId = useMemo(() => Number(instituteId), [instituteId]);
  const isValidInstituteId = Number.isInteger(numericInstituteId) && numericInstituteId > 0;
  const instituteQuery = useInstituteQuery(numericInstituteId, isValidInstituteId);
  const updateStatusMutation = useUpdateInstituteStatusMutation();

  const institute = instituteQuery.data;

  const handleStatusUpdate = async () => {
    if (!institute) {
      return;
    }

    const nextStatus = institute.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";

    try {
      await updateStatusMutation.mutateAsync({
        instituteId: institute.id,
        payload: { status: nextStatus },
      });
      toast.success(
        `${institute.name} has been ${nextStatus === "ACTIVE" ? "activated" : "deactivated"} successfully.`,
      );
      setIsDialogOpen(false);
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Unable to update institute status."));
    }
  };

  if (!isValidInstituteId) {
    return (
      <EmptyState
        title="Institute not found"
        description="The institute identifier is invalid. Head back to the directory and open a valid institute."
      />
    );
  }

  if (instituteQuery.isLoading) {
    return (
      <div className="space-y-6">
        <PageHeader
          eyebrow="Super Admin"
          title="Institute details"
          description="Loading institute metadata and access status."
        />
        <Card className="bg-white/90">
          <p className="text-sm text-ink-500">Fetching institute details...</p>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Super Admin"
        title={institute?.name ?? "Institute details"}
        description="Review institute metadata and control whether the tenant is active on the LMS."
        action={
          <div className="flex flex-wrap gap-3">
            <Link
              className="inline-flex h-11 items-center justify-center rounded-full border border-ink-200 bg-white px-5 text-sm font-semibold text-ink-700 transition hover:border-ocean-200 hover:text-ocean-600"
              href={APP_ROUTES.superAdminInstitutes}
            >
              Back to institutes
            </Link>
            {institute ? (
              <Button
                type="button"
                variant={institute.status === "ACTIVE" ? "danger" : "primary"}
                onClick={() => setIsDialogOpen(true)}
              >
                {institute.status === "ACTIVE" ? "Deactivate institute" : "Activate institute"}
              </Button>
            ) : null}
          </div>
        }
      />

      {instituteQuery.isError ? <InlineError message="Unable to load this institute right now." /> : null}

      {!instituteQuery.isLoading && !institute ? (
        <EmptyState
          title="Institute not found"
          description="The institute you requested does not exist or is no longer available."
        />
      ) : null}

      {institute ? (
        <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
          <Card className="space-y-5 bg-white/90">
            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <p className="text-sm font-medium text-ink-400">Institute code</p>
                <p className="mt-1 font-semibold text-ink-900">{institute.code}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-ink-400">Status</p>
                <div className="mt-2">
                  <StatusPill label={institute.status} tone={institute.status === "ACTIVE" ? "success" : "neutral"} />
                </div>
              </div>
              <div>
                <p className="text-sm font-medium text-ink-400">Email</p>
                <p className="mt-1 font-semibold text-ink-900">{institute.email}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-ink-400">Phone</p>
                <p className="mt-1 font-semibold text-ink-900">{institute.phone}</p>
              </div>
              <div className="md:col-span-2">
                <p className="text-sm font-medium text-ink-400">Address</p>
                <p className="mt-1 font-semibold text-ink-900">{institute.address}</p>
              </div>
            </div>
          </Card>

          <Card className="space-y-5 bg-white/90">
            <div>
              <p className="text-sm font-medium text-ink-400">Created at</p>
              <p className="mt-1 font-semibold text-ink-900">{formatDateTime(institute.createdAt)}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-ink-400">Updated at</p>
              <p className="mt-1 font-semibold text-ink-900">{formatDateTime(institute.updatedAt)}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-ink-400">Portal availability</p>
              <p className="mt-2 text-sm leading-6 text-ink-500">
                {institute.status === "ACTIVE"
                  ? "This institute currently has active access to the LMS."
                  : "This institute is inactive and its administrative access is currently restricted."}
              </p>
            </div>
          </Card>
        </div>
      ) : null}

      <SuperAdminConfirmDialog
        open={isDialogOpen}
        title={institute?.status === "ACTIVE" ? "Deactivate institute?" : "Activate institute?"}
        description={
          institute
            ? `This will ${institute.status === "ACTIVE" ? "disable" : "enable"} portal access for ${institute.name}.`
            : ""
        }
        confirmLabel={institute?.status === "ACTIVE" ? "Deactivate institute" : "Activate institute"}
        tone={institute?.status === "ACTIVE" ? "danger" : "primary"}
        isLoading={updateStatusMutation.isPending}
        onClose={() => setIsDialogOpen(false)}
        onConfirm={handleStatusUpdate}
      />
    </div>
  );
}
