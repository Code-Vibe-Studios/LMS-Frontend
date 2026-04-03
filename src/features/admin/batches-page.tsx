"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useDeferredValue, useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";

import { DataTable } from "@/components/data-table/data-table";
import { FormField } from "@/components/forms/form-field";
import { MultiSelectChecklist } from "@/components/forms/multi-select-checklist";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { InlineError } from "@/components/ui/inline-error";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/ui/page-header";
import { PaginationControls } from "@/components/ui/pagination-controls";
import { SearchField } from "@/components/ui/search-field";
import { Select } from "@/components/ui/select";
import { StatusPill } from "@/components/ui/status-pill";
import { batchFormSchema } from "@/features/admin/schemas";
import { useBatchesQuery, useCreateBatchMutation } from "@/hooks/use-batches";
import { useCourseOptionsQuery } from "@/hooks/use-courses";
import { useStudentOptionsQuery } from "@/hooks/use-students";
import { useTeacherOptionsQuery } from "@/hooks/use-teachers";
import { buildClientPagination } from "@/lib/api/helpers";
import { formatDate } from "@/lib/utils/format";
import type { BatchFormValues } from "@/types/forms";

type BatchFormInput = z.input<typeof batchFormSchema>;
type BatchFormOutput = z.output<typeof batchFormSchema>;

const defaultValues: BatchFormInput = {
  name: "",
  courseId: "",
  startDate: "",
  endDate: "",
  status: "ACTIVE",
  teacherIds: [],
  studentIds: [],
};

export function BatchesPage() {
  const [search, setSearch] = useState("");
  const [courseId, setCourseId] = useState("ALL");
  const [page, setPage] = useState(1);
  const deferredSearch = useDeferredValue(search);

  useEffect(() => {
    setPage(1);
  }, [courseId, deferredSearch]);

  const batchesQuery = useBatchesQuery();
  const createBatchMutation = useCreateBatchMutation();
  const courseOptionsQuery = useCourseOptionsQuery();
  const teacherOptionsQuery = useTeacherOptionsQuery();
  const studentOptionsQuery = useStudentOptionsQuery();
  const allBatches = batchesQuery.data ?? [];
  const filteredBatches = allBatches.filter((batch) => {
    const matchesSearch = `${batch.name} ${batch.course.title} ${batch.course.category}`
      .toLowerCase()
      .includes(deferredSearch.trim().toLowerCase());
    const matchesCourse = courseId === "ALL" || String(batch.course.id) === courseId;

    return matchesSearch && matchesCourse;
  });
  const paginatedBatches = buildClientPagination(filteredBatches, page, 10);

  const form = useForm<BatchFormInput, undefined, BatchFormOutput>({
    resolver: zodResolver(batchFormSchema),
    mode: "onChange",
    defaultValues,
  });

  const onSubmit = form.handleSubmit(async (values) => {
    await createBatchMutation.mutateAsync(values);
    form.reset(defaultValues);
  });

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Operations"
        title="Batch management"
        description="Create delivery cohorts, then assign teachers and students through the contract-backed batch flows."
      />

      <section className="grid gap-6 xl:grid-cols-[minmax(0,1.55fr)_440px]">
        <div className="space-y-4">
          <Card className="space-y-4">
            <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_260px]">
              <SearchField value={search} onChange={setSearch} placeholder="Search by batch name, course, or category" />
              <Select value={courseId} onChange={(event) => setCourseId(event.target.value)}>
                <option value="ALL">All courses</option>
                {(courseOptionsQuery.data ?? []).map((course) => (
                  <option key={course.value} value={course.value}>
                    {course.label}
                  </option>
                ))}
              </Select>
            </div>
            {batchesQuery.isError ? <InlineError message="Unable to load batches right now." /> : null}
          </Card>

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
                key: "schedule",
                header: "Dates",
                cell: (batch) => `${formatDate(batch.startDate)} to ${formatDate(batch.endDate)}`,
              },
              {
                key: "teachers",
                header: "Teachers",
                cell: (batch) => `${batch.assignedTeachersCount}`,
              },
              {
                key: "students",
                header: "Students",
                cell: (batch) => `${batch.assignedStudentsCount}`,
              },
              {
                key: "status",
                header: "Status",
                cell: (batch) => (
                  <StatusPill label={batch.status} tone={batch.status === "ACTIVE" ? "success" : "neutral"} />
                ),
              },
            ]}
            description="Cohorts with linked faculty and learner assignments."
            emptyDescription="Create your first batch to begin assigning people into delivery groups."
            emptyTitle="No batches found"
            isLoading={batchesQuery.isLoading}
            rows={paginatedBatches.items}
            title="Batch directory"
          />

          <PaginationControls
            page={paginatedBatches.meta.page}
            totalItems={paginatedBatches.meta.total}
            totalPages={paginatedBatches.meta.totalPages}
            onPageChange={setPage}
          />
        </div>

        <Card>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-ocean-600">Create batch</p>
          <h2 className="mt-3 font-display text-3xl text-ink-900">Launch a new cohort</h2>
          <p className="mt-2 text-sm leading-6 text-ink-500">
            Create the batch first, then let the frontend assign teachers and students through the follow-up endpoints.
          </p>

          <form className="mt-6 space-y-4" onSubmit={onSubmit}>
            <FormField label="Batch name" required error={form.formState.errors.name?.message}>
              <Input placeholder="Spring Boot April 2026" {...form.register("name")} />
            </FormField>
            <FormField label="Course" required error={form.formState.errors.courseId?.message}>
              <Select {...form.register("courseId")}>
                <option value="">Select a course</option>
                {(courseOptionsQuery.data ?? []).map((course) => (
                  <option key={course.value} value={course.value}>
                    {course.label}
                  </option>
                ))}
              </Select>
            </FormField>
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label="Start date" required error={form.formState.errors.startDate?.message}>
                <Input type="date" {...form.register("startDate")} />
              </FormField>
              <FormField label="End date" required error={form.formState.errors.endDate?.message}>
                <Input type="date" {...form.register("endDate")} />
              </FormField>
            </div>
            <FormField label="Status" required error={form.formState.errors.status?.message}>
              <Select {...form.register("status")}>
                <option value="ACTIVE">Active</option>
                <option value="INACTIVE">Inactive</option>
              </Select>
            </FormField>

            <Controller
              control={form.control}
              name="teacherIds"
              render={({ field }) => (
                <MultiSelectChecklist
                  helperText="Optional at creation time. The frontend will call the assign-teachers endpoint after the batch is created."
                  label="Teachers"
                  options={teacherOptionsQuery.data ?? []}
                  value={field.value ?? []}
                  onChange={field.onChange}
                />
              )}
            />

            <Controller
              control={form.control}
              name="studentIds"
              render={({ field }) => (
                <MultiSelectChecklist
                  helperText="Optional at creation time. The frontend will call the assign-students endpoint after the batch is created."
                  label="Students"
                  options={studentOptionsQuery.data ?? []}
                  value={field.value ?? []}
                  onChange={field.onChange}
                />
              )}
            />

            <Button
              className="w-full"
              disabled={!form.formState.isValid}
              isLoading={createBatchMutation.isPending}
              size="lg"
              type="submit"
            >
              Create batch
            </Button>
          </form>
        </Card>
      </section>
    </div>
  );
}
