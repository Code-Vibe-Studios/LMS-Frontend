"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useDeferredValue, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { DataTable } from "@/components/data-table/data-table";
import { FormField } from "@/components/forms/form-field";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { InlineError } from "@/components/ui/inline-error";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/ui/page-header";
import { PaginationControls } from "@/components/ui/pagination-controls";
import { SearchField } from "@/components/ui/search-field";
import { Select } from "@/components/ui/select";
import { StatusPill } from "@/components/ui/status-pill";
import { teacherFormSchema } from "@/features/admin/schemas";
import { useCreateTeacherMutation, useTeachersQuery, useUpdateTeacherStatusMutation } from "@/hooks/use-teachers";
import { canCreateManager, canDeactivateUser, getCreatableInstituteUserRoles } from "@/lib/auth/permissions";
import { buildClientPagination } from "@/lib/api/helpers";
import { useAuthStore } from "@/store/auth-store";
import type { TeacherFormValues } from "@/types/forms";

type TeacherFormSchemaValues = z.infer<typeof teacherFormSchema>;

const defaultValues: TeacherFormValues = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  password: "",
  role: "TEACHER",
  status: "ACTIVE",
};

export function TeachersPage() {
  const currentUserRole = useAuthStore((state) => state.user?.role ?? null);
  const canCreateManagerUsers = canCreateManager(currentUserRole);
  const creatableRoles = getCreatableInstituteUserRoles(currentUserRole);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("ALL");
  const [page, setPage] = useState(1);
  const deferredSearch = useDeferredValue(search);

  useEffect(() => {
    setPage(1);
  }, [deferredSearch, status]);

  const teachersQuery = useTeachersQuery();
  const createTeacherMutation = useCreateTeacherMutation();
  const updateStatusMutation = useUpdateTeacherStatusMutation();
  const allTeachers = teachersQuery.data ?? [];
  const filteredTeachers = allTeachers.filter((teacher) => {
    const matchesSearch = `${teacher.fullName} ${teacher.email} ${teacher.phone}`
      .toLowerCase()
      .includes(deferredSearch.trim().toLowerCase());
    const matchesStatus = status === "ALL" || teacher.status === status;

    return matchesSearch && matchesStatus;
  });
  const paginatedTeachers = buildClientPagination(filteredTeachers, page, 10);

  const form = useForm<TeacherFormSchemaValues>({
    resolver: zodResolver(teacherFormSchema),
    mode: "onChange",
    defaultValues,
  });

  const onSubmit = form.handleSubmit(async (values) => {
    await createTeacherMutation.mutateAsync({
      ...values,
      role: canCreateManagerUsers ? values.role : "TEACHER",
    });
    form.reset(defaultValues);
  });

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="People"
        title="Teacher management"
        description="Create teacher profiles, review staff records, and quickly activate or deactivate access."
      />

      <section className="grid gap-6 xl:grid-cols-[minmax(0,1.55fr)_420px]">
        <div className="space-y-4">
          <Card className="space-y-4">
            <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_220px]">
              <SearchField value={search} onChange={setSearch} placeholder="Search by teacher name, email, or phone" />
              <Select value={status} onChange={(event) => setStatus(event.target.value)}>
                <option value="ALL">All statuses</option>
                <option value="ACTIVE">Active only</option>
                <option value="INACTIVE">Inactive only</option>
              </Select>
            </div>
            {teachersQuery.isError ? <InlineError message="Unable to load teachers right now." /> : null}
          </Card>

          <DataTable
            columns={[
              {
                key: "teacher",
                header: "Teacher",
                cell: (teacher) => (
                  <div>
                    <p className="font-semibold text-ink-900">{teacher.fullName}</p>
                    <p className="mt-1 text-xs text-ink-400">{teacher.email}</p>
                  </div>
                ),
              },
              {
                key: "phone",
                header: "Phone",
                cell: (teacher) => teacher.phone,
              },
              {
                key: "role",
                header: "Role",
                cell: (teacher) => formatRoleLabel(teacher.role),
              },
              {
                key: "status",
                header: "Status",
                cell: (teacher) => (
                  <div className="flex items-center gap-3">
                    <StatusPill label={teacher.status} tone={teacher.status === "ACTIVE" ? "success" : "neutral"} />
                    {canDeactivateUser(currentUserRole, teacher.role) ? (
                      <Button
                        size="sm"
                        variant={teacher.status === "ACTIVE" ? "outline" : "secondary"}
                        isLoading={updateStatusMutation.isPending && updateStatusMutation.variables?.id === teacher.id}
                        onClick={() =>
                          updateStatusMutation.mutate({
                            id: teacher.id,
                            active: teacher.status !== "ACTIVE",
                          })
                        }
                        type="button"
                      >
                        {teacher.status === "ACTIVE" ? "Deactivate" : "Activate"}
                      </Button>
                    ) : null}
                  </div>
                ),
              },
            ]}
            description="Faculty records with quick access control actions."
            emptyDescription="Create your first teacher to start staffing batches."
            emptyTitle="No teachers found"
            isLoading={teachersQuery.isLoading}
            rows={paginatedTeachers.items}
            title="Teacher directory"
          />

          <PaginationControls
            page={paginatedTeachers.meta.page}
            totalItems={paginatedTeachers.meta.total}
            totalPages={paginatedTeachers.meta.totalPages}
            onPageChange={setPage}
          />
        </div>

        <Card>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-ocean-600">Create staff user</p>
          <h2 className="mt-3 font-display text-3xl text-ink-900">Add a new staff profile</h2>
          <p className="mt-2 text-sm leading-6 text-ink-500">
            Generate a staff profile with a temporary password and set their access state immediately.
          </p>

          <form className="mt-6 space-y-4" onSubmit={onSubmit}>
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label="First name" required error={form.formState.errors.firstName?.message}>
                <Input placeholder="Anita" {...form.register("firstName")} />
              </FormField>
              <FormField label="Last name" required error={form.formState.errors.lastName?.message}>
                <Input placeholder="Rao" {...form.register("lastName")} />
              </FormField>
            </div>
            <FormField label="Email" required error={form.formState.errors.email?.message}>
              <Input placeholder="teacher@institute.edu" {...form.register("email")} />
            </FormField>
            <FormField label="Phone" required error={form.formState.errors.phone?.message}>
              <Input placeholder="9876543210" {...form.register("phone")} />
            </FormField>
            <FormField
              label="Temporary password"
              required
              description="Login details will be emailed to the user after account creation."
              error={form.formState.errors.password?.message}
            >
              <Input type="password" placeholder="Create a secure password" {...form.register("password")} />
            </FormField>
            <FormField
              label="Role"
              required
              description={canCreateManagerUsers ? "Institute admins can create teacher or manager users." : undefined}
              error={form.formState.errors.role?.message}
            >
              <Select {...form.register("role")}>
                {creatableRoles.map((role) => (
                  <option key={role} value={role}>
                    {formatRoleLabel(role)}
                  </option>
                ))}
              </Select>
            </FormField>
            <FormField label="Status" required error={form.formState.errors.status?.message}>
              <Select {...form.register("status")}>
                <option value="ACTIVE">Active</option>
                <option value="INACTIVE">Inactive</option>
              </Select>
            </FormField>
            <Button
              className="w-full"
              disabled={!form.formState.isValid}
              isLoading={createTeacherMutation.isPending}
              size="lg"
              type="submit"
            >
              Create user
            </Button>
          </form>
        </Card>
      </section>
    </div>
  );
}

function formatRoleLabel(role: string) {
  if (role === "INSTITUTE_ADMIN") {
    return "Institute Admin";
  }

  if (role === "SUPER_ADMIN") {
    return "Super Admin";
  }

  if (role === "MANAGER") {
    return "Manager";
  }

  if (role === "TEACHER") {
    return "Teacher";
  }

  return "Student";
}
