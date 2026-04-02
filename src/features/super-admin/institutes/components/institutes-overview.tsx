"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Building2, Eye, Power, RefreshCcw } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { ConfirmActionDialog } from "@/components/shared/confirm-action-dialog";
import { DataTable } from "@/components/shared/data-table";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { PageHeader } from "@/components/shared/page-header";
import { PaginationControls } from "@/components/shared/pagination-controls";
import { SearchInput } from "@/components/shared/search-input";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { superAdminDashboardQueryKeys } from "@/features/super-admin/dashboard/api/dashboard.service";
import { useInstitutesQuery } from "@/features/super-admin/institutes/api/use-institutes-query";
import { instituteQueryKeys } from "@/features/super-admin/institutes/api/institutes.service";
import { useUpdateInstituteStatusMutation } from "@/features/super-admin/institutes/api/use-update-institute-status-mutation";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { DEFAULT_PAGE_SIZE } from "@/lib/constants/app";
import { formatDate } from "@/lib/utils/format";
import type { EntityStatus } from "@/types/common";
import type { InstituteListItem } from "@/types/institute";

export function InstitutesOverview() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<EntityStatus | "">("");
  const [selectedInstitute, setSelectedInstitute] = useState<InstituteListItem | null>(null);
  const debouncedSearch = useDebouncedValue(search);

  const institutesQuery = useInstitutesQuery({
    page,
    size: DEFAULT_PAGE_SIZE,
    search: debouncedSearch.trim() || undefined,
    status,
  });
  const updateStatusMutation = useUpdateInstituteStatusMutation();

  const columns = useMemo(
    () => [
      {
        id: "name",
        header: "Institute Name",
        cell: (row: InstituteListItem) => (
          <div className="space-y-1">
            <p className="font-medium">{row.name}</p>
            <p className="text-xs text-muted-foreground">{row.code}</p>
          </div>
        ),
      },
      {
        id: "email",
        header: "Email",
        cell: (row: InstituteListItem) => <span className="text-sm">{row.email}</span>,
      },
      {
        id: "phone",
        header: "Phone",
        cell: (row: InstituteListItem) => <span className="text-sm">{row.phone}</span>,
      },
      {
        id: "status",
        header: "Status",
        cell: (row: InstituteListItem) => <StatusBadge status={row.status} />,
      },
      {
        id: "createdAt",
        header: "Created Date",
        cell: (row: InstituteListItem) => <span className="text-sm">{formatDate(row.createdAt)}</span>,
      },
      {
        id: "actions",
        header: "Actions",
        className: "w-[220px]",
        cell: (row: InstituteListItem) => (
          <div className="flex flex-wrap gap-2">
            <Button asChild size="sm" variant="outline">
              <Link href={`/super-admin/institutes/${row.id}`}>
                <Eye className="size-4" />
                View
              </Link>
            </Button>
            <Button
              onClick={() => setSelectedInstitute(row)}
              size="sm"
              variant={row.status === "ACTIVE" ? "destructive" : "outline"}
            >
              <Power className="size-4" />
              {row.status === "ACTIVE" ? "Deactivate" : "Activate"}
            </Button>
          </div>
        ),
      },
    ],
    [],
  );

  const handleStatusChange = async () => {
    if (!selectedInstitute) {
      return;
    }

    const nextStatus = selectedInstitute.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";

    try {
      await updateStatusMutation.mutateAsync({
        id: selectedInstitute.id,
        payload: {
          status: nextStatus,
        },
      });

      await Promise.all([
        queryClient.invalidateQueries({ queryKey: instituteQueryKeys.all }),
        queryClient.invalidateQueries({ queryKey: superAdminDashboardQueryKeys.summary }),
      ]);

      toast.success(
        `${selectedInstitute.name} has been ${nextStatus === "ACTIVE" ? "activated" : "deactivated"} successfully.`,
      );
      setSelectedInstitute(null);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to update institute status.");
    }
  };

  if (institutesQuery.isLoading) {
    return <LoadingState title="Loading institutes" description="Fetching the institute directory." />;
  }

  if (institutesQuery.isError) {
    return (
      <ErrorState
        description="We could not load institutes right now."
        onAction={() => institutesQuery.refetch()}
      />
    );
  }

  const pageData = institutesQuery.data;

  if (!pageData) {
    return <LoadingState title="Loading institutes" description="Fetching the institute directory." />;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Institutes"
        description="Create, review, and activate or deactivate institutes from a single operational view."
        actions={
          <Button asChild>
            <Link href="/super-admin/institutes/create">Create institute</Link>
          </Button>
        }
      />

      <Card className="bg-white/88">
        <CardContent className="flex flex-col gap-4 px-6 py-6 lg:flex-row lg:items-end">
          <div className="w-full lg:flex-1">
            <p className="mb-2 text-sm font-medium">Search</p>
            <SearchInput
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(0);
              }}
              placeholder="Search by name, code, or email"
              value={search}
            />
          </div>
          <div className="w-full lg:max-w-[220px]">
            <p className="mb-2 text-sm font-medium">Status</p>
            <Select
              onChange={(event) => {
                setStatus(event.target.value as EntityStatus | "");
                setPage(0);
              }}
              value={status}
            >
              <option value="">All statuses</option>
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
            </Select>
          </div>
          <Button onClick={() => institutesQuery.refetch()} variant="outline">
            <RefreshCcw className="size-4" />
            Refresh
          </Button>
        </CardContent>
      </Card>

      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          {pageData.totalElements} institute{pageData.totalElements === 1 ? "" : "s"} found
        </p>
        {institutesQuery.isFetching ? <p className="text-sm text-muted-foreground">Refreshing data...</p> : null}
      </div>

      <DataTable
        columns={columns}
        data={pageData.content}
        emptyState={
          <EmptyState
            actionLabel="Create institute"
            description="No institutes matched your current search or filter criteria."
            icon={Building2}
            onAction={() => router.push("/super-admin/institutes/create")}
            title="No institutes found"
          />
        }
        getRowKey={(row) => String(row.id)}
      />

      <PaginationControls
        isLastPage={pageData.last}
        isLoading={institutesQuery.isFetching}
        onNext={() => setPage((currentPage) => currentPage + 1)}
        onPrevious={() => setPage((currentPage) => Math.max(currentPage - 1, 0))}
        page={pageData.page}
        totalPages={pageData.totalPages}
      />

      <ConfirmActionDialog
        confirmLabel={selectedInstitute?.status === "ACTIVE" ? "Deactivate institute" : "Activate institute"}
        confirmVariant={selectedInstitute?.status === "ACTIVE" ? "destructive" : "default"}
        description={
          selectedInstitute
            ? `This will ${
                selectedInstitute.status === "ACTIVE" ? "disable" : "enable"
              } portal access for ${selectedInstitute.name}.`
            : ""
        }
        isLoading={updateStatusMutation.isPending}
        onConfirm={handleStatusChange}
        onOpenChange={(open) => {
          if (!open) {
            setSelectedInstitute(null);
          }
        }}
        open={Boolean(selectedInstitute)}
        title={selectedInstitute?.status === "ACTIVE" ? "Deactivate institute?" : "Activate institute?"}
      />
    </div>
  );
}
