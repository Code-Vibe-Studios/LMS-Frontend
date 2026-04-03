"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { getApiErrorMessage } from "@/lib/api/client";
import { queryKeys } from "@/lib/api/query-keys";
import { coursesService } from "@/lib/api/services";
import type { Course } from "@/types/entities";

export function useCoursesQuery() {
  return useQuery({
    queryKey: queryKeys.courses,
    queryFn: coursesService.list,
  });
}

export function useCourseOptionsQuery() {
  return useQuery({
    queryKey: queryKeys.courseOptions,
    queryFn: coursesService.listOptions,
  });
}

export function useCreateCourseMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: coursesService.create,
    onSuccess: () => {
      toast.success("Course created successfully.");
      queryClient.invalidateQueries({ queryKey: queryKeys.courses });
      queryClient.invalidateQueries({ queryKey: queryKeys.courseOptions });
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Unable to create course."));
    },
  });
}

export function useUpdateCourseMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: Parameters<typeof coursesService.update>[1] }) =>
      coursesService.update(id, payload),
    onSuccess: () => {
      toast.success("Course updated successfully.");
      queryClient.invalidateQueries({ queryKey: queryKeys.courses });
      queryClient.invalidateQueries({ queryKey: queryKeys.courseOptions });
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Unable to update course."));
    },
  });
}

export function useToggleCoursePublishMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, published }: { id: number; published: boolean }) => coursesService.togglePublish(id, published),
    onMutate: async ({ id, published }) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.courses });
      const previousCourses = queryClient.getQueryData<Course[]>(queryKeys.courses);

      queryClient.setQueryData<Course[]>(
        queryKeys.courses,
        (previousCourses ?? []).map((course) =>
          course.id === id
            ? {
                ...course,
                status: published ? "PUBLISHED" : "DRAFT",
              }
            : course,
        ),
      );

      return { previousCourses };
    },
    onSuccess: (_, { published }) => {
      toast.success(published ? "Course published." : "Course unpublished.");
    },
    onError: (error, _, context) => {
      queryClient.setQueryData(queryKeys.courses, context?.previousCourses);
      toast.error(getApiErrorMessage(error, "Unable to update publish status."));
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.courses });
    },
  });
}
