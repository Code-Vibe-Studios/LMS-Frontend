"use client";

import Link from "next/link";
import { useDeferredValue, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

import { DataTable } from "@/components/data-table/data-table";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { InlineError } from "@/components/ui/inline-error";
import { PageHeader } from "@/components/ui/page-header";
import { PaginationControls } from "@/components/ui/pagination-controls";
import { SearchField } from "@/components/ui/search-field";
import { Select } from "@/components/ui/select";
import { StatusPill } from "@/components/ui/status-pill";
import { SuperAdminConfirmDialog } from "@/features/super-admin/components/super-admin-confirm-dialog";
import { useInstitutesQuery, useUpdateInstituteStatusMutation } from "@/features/super-admin/hooks/use-super-admin";
import type { InstituteListItem } from "@/features/super-admin/types/super-admin";
import { getApiErrorMessage } from "@/lib/api/client";
import { APP_ROUTES } from "@/lib/constants/routes";
import { formatDate } from "@/lib/utils/format";

const PAGE_SIZE = 10;

export function SuperAdminInstitutesPage() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<"ACTIVE" | "INACTIVE" | "">("");
  const [page, setPage] = useState(1);
  const [selectedInstitute, setSelectedInstitute] = useState<InstituteListItem | null>(null);
  const deferredSearch = useDeferredValue(search);

  useEffect(() => {
    setPage(1);
  }, [deferredSearch, status]);

  const institutesQuery = useInstitutesQuery({
    page: page - 1,
    size: PAGE_SIZE,
    search: deferredSearch.trim() || undefined,
    status: status || undefined,
  });
  const updateStatusMutation = useUpdateInstituteStatusMutation();

  const rows = institutesQuery.data?.items ?? [];
  const meta = institutesQuery.data?.meta;

  const columns = useMemo(
    () => [
      {
        key: "name",
        header: "Institute",
        cell: (institute: InstituteListItem) => (
          <div>
            <p className="font-semibold text-ink-900">{institute.name}</p>
            <p className="mt-1 text-xs text-ink-400">{institute.code}</p>
          </div>
        ),
      },
      {
        key: "email",
        header: "Email",
        cell: (institute: InstituteListItem) => institute.email,
      },
      {
        key: "phone",
        header: "Phone",
        cell: (institute: InstituteListItem) => institute.phone,
      },
      {
        key: "status",
        header: "Status",
        cell: (institute: InstituteListItem) => (
          <StatusPill label={institute.status} tone={institute.status === "ACTIVE" ? "success" : "neutral"} />
        ),
      },
      {
        key: "createdAt",
        header: "Created",
        cell: (institute: InstituteListItem) => formatDate(institute.createdAt),
      },
      {
        key: "actions",
        header: "Actions",
        className: "flex justify-end gap-2",
        cell: (institute: InstituteListItem) => (
          <div className="flex flex-wrap justify-end gap-2">
            <Link
              className="inline-flex h-10 items-center justify-center rounded-full border border-ink-200 bg-white px-4 text-sm font-semibold text-ink-700 transition hover:border-ocean-200 hover:text-ocean-600"
              href={APP_ROUTES.superAdminInstituteDetail(institute.id)}
            >
              View
            </Link>
            <Button
              type="button"
              size="sm"
              variant={institute.status === "ACTIVE" ? "danger" : "outline"}
              onClick={() => setSelectedInstitute(institute)}
            >
              {institute.status === "ACTIVE" ? "Deactivate" : "Activate"}
            </Button>
          </div>
        ),
      },
    ],
    [],
  );

  const handleStatusUpdate = async () => {
    if (!selectedInstitute) {
      return;
    }

    const nextStatus = selectedInstitute.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";

    try {
      await updateStatusMutation.mutateAsync({
        instituteId: selectedInstitute.id,
        payload: { status: nextStatus },
      });
      toast.success(
        `${selectedInstitute.name} has been ${nextStatus === "ACTIVE" ? "activated" : "deactivated"} successfully.`,
      );
      setSelectedInstitute(null);
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Unable to update institute status."));
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Super Admin"
        title="Institute directory"
        description="Search, review, and manage institutes across the LMS platform."
        action={
          <Link
            className="inline-flex h-11 items-center justify-center rounded-full bg-ink-900 px-5 text-sm font-semibold text-white transition hover:bg-ink-700"
            href={APP_ROUTES.superAdminInstituteCreate}
          >
            Create institute
          </Link>
        }
      />

      <Card className="space-y-4 bg-white/88">
        <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_220px]">
          <SearchField value={search} onChange={setSearch} placeholder="Search by institute name, code, or email" />
          <Select value={status} onChange={(event) => setStatus(event.target.value as "ACTIVE" | "INACTIVE" | "")}>
            <option value="">All statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
          </Select>
        </div>
        {institutesQuery.isError ? <InlineError message="Unable to load institutes right now." /> : null}
      </Card>

      <DataTable
        columns={columns}
        description="Tenant institutes registered on the LMS platform."
        emptyDescription="No institutes matched your current search. Try adjusting filters or create a new institute."
        emptyTitle="No institutes found"
        isLoading={institutesQuery.isLoading}
        rows={rows}
        title="Institutes"
      />

      {!institutesQuery.isLoading && rows.length === 0 ? null : (
        <PaginationControls
          page={meta?.page ?? page}
          totalItems={meta?.total ?? rows.length}
          totalPages={meta?.totalPages ?? 1}
          onPageChange={setPage}
        />
      )}

      <SuperAdminConfirmDialog
        open={Boolean(selectedInstitute)}
        title={selectedInstitute?.status === "ACTIVE" ? "Deactivate institute?" : "Activate institute?"}
        description={
          selectedInstitute
            ? `This will ${selectedInstitute.status === "ACTIVE" ? "disable" : "enable"} portal access for ${selectedInstitute.name}.`
            : ""
        }
        confirmLabel={selectedInstitute?.status === "ACTIVE" ? "Deactivate institute" : "Activate institute"}
        tone={selectedInstitute?.status === "ACTIVE" ? "danger" : "primary"}
        isLoading={updateStatusMutation.isPending}
        onClose={() => setSelectedInstitute(null)}
        onConfirm={handleStatusUpdate}
      />
    </div>
  );
}
