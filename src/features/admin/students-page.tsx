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
import { studentFormSchema } from "@/features/admin/schemas";
import { useCreateStudentMutation, useStudentsQuery } from "@/hooks/use-students";
import { buildClientPagination } from "@/lib/api/helpers";
import type { StudentFormValues } from "@/types/forms";

type StudentFormSchemaValues = z.infer<typeof studentFormSchema>;

const defaultValues: StudentFormValues = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  password: "",
  status: "ACTIVE",
};

export function StudentsPage() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("ALL");
  const [page, setPage] = useState(1);
  const deferredSearch = useDeferredValue(search);

  useEffect(() => {
    setPage(1);
  }, [deferredSearch, status]);

  const studentsQuery = useStudentsQuery();
  const createStudentMutation = useCreateStudentMutation();
  const allStudents = studentsQuery.data ?? [];
  const filteredStudents = allStudents.filter((student) => {
    const matchesSearch = `${student.fullName} ${student.email} ${student.phone}`
      .toLowerCase()
      .includes(deferredSearch.trim().toLowerCase());
    const matchesStatus = status === "ALL" || student.status === status;

    return matchesSearch && matchesStatus;
  });
  const paginatedStudents = buildClientPagination(filteredStudents, page, 10);

  const form = useForm<StudentFormSchemaValues>({
    resolver: zodResolver(studentFormSchema),
    mode: "onChange",
    defaultValues,
  });

  const onSubmit = form.handleSubmit(async (values) => {
    await createStudentMutation.mutateAsync(values);
    form.reset(defaultValues);
  });

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="People"
        title="Student management"
        description="Create student profiles, search active learners, and keep enrollment records tidy."
      />

      <section className="grid gap-6 xl:grid-cols-[minmax(0,1.55fr)_420px]">
        <div className="space-y-4">
          <Card className="space-y-4">
            <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_220px]">
              <SearchField value={search} onChange={setSearch} placeholder="Search by student name, email, or phone" />
              <Select value={status} onChange={(event) => setStatus(event.target.value)}>
                <option value="ALL">All statuses</option>
                <option value="ACTIVE">Active only</option>
                <option value="INACTIVE">Inactive only</option>
              </Select>
            </div>
            {studentsQuery.isError ? <InlineError message="Unable to load students right now." /> : null}
          </Card>

          <DataTable
            columns={[
              {
                key: "student",
                header: "Student",
                cell: (student) => (
                  <div>
                    <p className="font-semibold text-ink-900">{student.fullName}</p>
                    <p className="mt-1 text-xs text-ink-400">{student.email}</p>
                  </div>
                ),
              },
              {
                key: "phone",
                header: "Phone",
                cell: (student) => student.phone,
              },
              {
                key: "role",
                header: "Role",
                cell: () => "Student",
              },
              {
                key: "status",
                header: "Status",
                cell: (student) => (
                  <StatusPill label={student.status} tone={student.status === "ACTIVE" ? "success" : "neutral"} />
                ),
              },
            ]}
            description="Learner records across active and pending enrollments."
            emptyDescription="Create your first student to begin populating batches."
            emptyTitle="No students found"
            isLoading={studentsQuery.isLoading}
            rows={paginatedStudents.items}
            title="Student directory"
          />

          <PaginationControls
            page={paginatedStudents.meta.page}
            totalItems={paginatedStudents.meta.total}
            totalPages={paginatedStudents.meta.totalPages}
            onPageChange={setPage}
          />
        </div>

        <Card>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-ocean-600">Create student</p>
          <h2 className="mt-3 font-display text-3xl text-ink-900">Add a new learner</h2>
          <p className="mt-2 text-sm leading-6 text-ink-500">
            Spin up a student account with a temporary password and set their access state up front.
          </p>

          <form className="mt-6 space-y-4" onSubmit={onSubmit}>
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label="First name" required error={form.formState.errors.firstName?.message}>
                <Input placeholder="Aarav" {...form.register("firstName")} />
              </FormField>
              <FormField label="Last name" required error={form.formState.errors.lastName?.message}>
                <Input placeholder="Mehta" {...form.register("lastName")} />
              </FormField>
            </div>
            <FormField label="Email" required error={form.formState.errors.email?.message}>
              <Input placeholder="student@institute.edu" {...form.register("email")} />
            </FormField>
            <FormField label="Phone" required error={form.formState.errors.phone?.message}>
              <Input placeholder="9999999999" {...form.register("phone")} />
            </FormField>
            <FormField
              label="Temporary password"
              required
              description="Login details will be emailed to the student after account creation."
              error={form.formState.errors.password?.message}
            >
              <Input type="password" placeholder="Create a secure password" {...form.register("password")} />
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
              isLoading={createStudentMutation.isPending}
              size="lg"
              type="submit"
            >
              Create student
            </Button>
          </form>
        </Card>
      </section>
    </div>
  );
}
