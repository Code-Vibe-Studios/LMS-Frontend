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
import { Textarea } from "@/components/ui/textarea";
import { courseFormSchema } from "@/features/admin/schemas";
import {
  useCoursesQuery,
  useCreateCourseMutation,
  useToggleCoursePublishMutation,
  useUpdateCourseMutation,
} from "@/hooks/use-courses";
import { buildClientPagination } from "@/lib/api/helpers";
import { formatDate } from "@/lib/utils/format";
import type { Course } from "@/types/entities";

type CourseFormInput = z.input<typeof courseFormSchema>;
type CourseFormOutput = z.output<typeof courseFormSchema>;

const defaultValues: CourseFormInput = {
  title: "",
  description: "",
  category: "",
  thumbnailUrl: "",
  status: "DRAFT",
};

function getCourseFormValues(course?: Course | null): CourseFormInput {
  if (!course) {
    return defaultValues;
  }

  return {
    title: course.title,
    description: course.description,
    category: course.category,
    thumbnailUrl: course.thumbnailUrl ?? "",
    status: course.status,
  };
}

export function CoursesPage() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [page, setPage] = useState(1);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const deferredSearch = useDeferredValue(search);

  useEffect(() => {
    setPage(1);
  }, [deferredSearch, statusFilter]);

  const coursesQuery = useCoursesQuery();
  const createCourseMutation = useCreateCourseMutation();
  const updateCourseMutation = useUpdateCourseMutation();
  const togglePublishMutation = useToggleCoursePublishMutation();
  const allCourses = coursesQuery.data ?? [];
  const filteredCourses = allCourses.filter((course) => {
    const matchesSearch = `${course.title} ${course.category} ${course.description}`
      .toLowerCase()
      .includes(deferredSearch.trim().toLowerCase());
    const matchesStatus = statusFilter === "ALL" || course.status === statusFilter;

    return matchesSearch && matchesStatus;
  });
  const paginatedCourses = buildClientPagination(filteredCourses, page, 10);

  const form = useForm<CourseFormInput, undefined, CourseFormOutput>({
    resolver: zodResolver(courseFormSchema),
    mode: "onChange",
    defaultValues,
  });

  useEffect(() => {
    form.reset(getCourseFormValues(editingCourse));
  }, [editingCourse, form]);

  const onSubmit = form.handleSubmit(async (values) => {
    if (editingCourse) {
      await updateCourseMutation.mutateAsync({ id: editingCourse.id, payload: values });
      setEditingCourse(null);
      return;
    }

    await createCourseMutation.mutateAsync(values);
    form.reset(defaultValues);
  });

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Catalog"
        title="Course management"
        description="Create or update course offerings and control what gets published to the learning portal."
      />

      <section className="grid gap-6 xl:grid-cols-[minmax(0,1.55fr)_420px]">
        <div className="space-y-4">
          <Card className="space-y-4">
            <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_220px]">
              <SearchField value={search} onChange={setSearch} placeholder="Search by course title, category, or description" />
              <Select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
                <option value="ALL">All courses</option>
                <option value="PUBLISHED">Published only</option>
                <option value="DRAFT">Draft only</option>
              </Select>
            </div>
            {coursesQuery.isError ? <InlineError message="Unable to load courses right now." /> : null}
          </Card>

          <DataTable
            columns={[
              {
                key: "course",
                header: "Course",
                cell: (course) => (
                  <div>
                    <p className="font-semibold text-ink-900">{course.title}</p>
                    <p className="mt-1 text-xs text-ink-400">{course.category}</p>
                  </div>
                ),
              },
              {
                key: "thumbnail",
                header: "Thumbnail",
                cell: (course) => (course.thumbnailUrl ? "Provided" : "Not set"),
              },
              {
                key: "updated",
                header: "Updated",
                cell: (course) => formatDate(course.updatedAt ?? course.createdAt),
              },
              {
                key: "status",
                header: "State",
                cell: (course) => (
                  <div className="flex items-center gap-3">
                    <StatusPill
                      label={course.status === "PUBLISHED" ? "Published" : "Draft"}
                      tone={course.status === "PUBLISHED" ? "success" : "warning"}
                    />
                    <Button
                      size="sm"
                      variant={course.status === "PUBLISHED" ? "outline" : "secondary"}
                      isLoading={togglePublishMutation.isPending && togglePublishMutation.variables?.id === course.id}
                      onClick={() =>
                        togglePublishMutation.mutate({
                          id: course.id,
                          published: course.status !== "PUBLISHED",
                        })
                      }
                      type="button"
                    >
                      {course.status === "PUBLISHED" ? "Unpublish" : "Publish"}
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => setEditingCourse(course)} type="button">
                      Edit
                    </Button>
                  </div>
                ),
              },
            ]}
            description="Course catalog with live publication controls."
            emptyDescription="Create your first course to start assembling batches."
            emptyTitle="No courses found"
            isLoading={coursesQuery.isLoading}
            rows={paginatedCourses.items}
            title="Course catalog"
          />

          <PaginationControls
            page={paginatedCourses.meta.page}
            totalItems={paginatedCourses.meta.total}
            totalPages={paginatedCourses.meta.totalPages}
            onPageChange={setPage}
          />
        </div>

        <Card>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-ocean-600">
            {editingCourse ? "Edit course" : "Create course"}
          </p>
          <h2 className="mt-3 font-display text-3xl text-ink-900">
            {editingCourse ? "Update catalog details" : "Add a new course"}
          </h2>
          <p className="mt-2 text-sm leading-6 text-ink-500">
            Keep the learning catalog consistent with clear details and a reliable publish state.
          </p>

          <form className="mt-6 space-y-4" onSubmit={onSubmit}>
            <FormField label="Course title" required error={form.formState.errors.title?.message}>
              <Input placeholder="Spring Boot Masterclass" {...form.register("title")} />
            </FormField>
            <FormField label="Category" required error={form.formState.errors.category?.message}>
              <Input placeholder="Programming" {...form.register("category")} />
            </FormField>
            <FormField label="Description" required error={form.formState.errors.description?.message}>
              <Textarea placeholder="Complete full-stack training program" {...form.register("description")} />
            </FormField>
            <FormField label="Thumbnail link" error={form.formState.errors.thumbnailUrl?.message}>
              <Input placeholder="https://assets.your-institute.edu/course-cover.png" {...form.register("thumbnailUrl")} />
            </FormField>
            <FormField label="Status" required error={form.formState.errors.status?.message}>
              <Select {...form.register("status")}>
                <option value="DRAFT">Draft</option>
                <option value="PUBLISHED">Published</option>
              </Select>
            </FormField>
            <div className="flex gap-3">
              <Button
                className="flex-1"
                disabled={!form.formState.isValid}
                isLoading={createCourseMutation.isPending || updateCourseMutation.isPending}
                size="lg"
                type="submit"
              >
                {editingCourse ? "Save changes" : "Create course"}
              </Button>
              {editingCourse ? (
                <Button variant="outline" onClick={() => setEditingCourse(null)} size="lg" type="button">
                  Cancel
                </Button>
              ) : null}
            </div>
          </form>
        </Card>
      </section>
    </div>
  );
}
