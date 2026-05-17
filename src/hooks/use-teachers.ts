"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { getApiErrorMessage } from "@/lib/api/client";
import { showEmailAwareSuccessToast } from "@/lib/api/email-notifications";
import { queryKeys } from "@/lib/api/query-keys";
import { teachersService } from "@/lib/api/services";
import type { Teacher } from "@/types/entities";

export function useTeachersQuery() {
  return useQuery({
    queryKey: queryKeys.teachers,
    queryFn: teachersService.list,
  });
}

export const useTeachers = useTeachersQuery;

export function useTeacherOptionsQuery() {
  return useQuery({
    queryKey: queryKeys.teacherOptions,
    queryFn: teachersService.listOptions,
  });
}

export function useCreateTeacherMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: teachersService.create,
    onSuccess: (teacher) => {
      const roleLabel = teacher.role === "MANAGER" ? "Manager" : "Teacher";
      const roleObject = teacher.role === "MANAGER" ? "manager" : "teacher";

      showEmailAwareSuccessToast(teacher, {
        success: `${roleLabel} created successfully.`,
        emailSuccess: `${roleLabel} created successfully. Login details have been sent to the ${roleObject} by email.`,
        emailFailure: `${roleLabel} created successfully, but email notification could not be sent.`,
      });
      queryClient.invalidateQueries({ queryKey: queryKeys.teachers });
      queryClient.invalidateQueries({ queryKey: queryKeys.teacherOptions });
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Unable to create user."));
    },
  });
}

export function useUpdateTeacherStatusMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, active }: { id: number; active: boolean }) => teachersService.updateStatus(id, active),
    onMutate: async ({ id, active }) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.teachers });
      const previousTeachers = queryClient.getQueryData<Teacher[]>(queryKeys.teachers);

      queryClient.setQueryData<Teacher[]>(
        queryKeys.teachers,
        (previousTeachers ?? []).map((teacher) =>
          teacher.id === id
            ? {
                ...teacher,
                status: active ? "ACTIVE" : "INACTIVE",
              }
            : teacher,
        ),
      );

      return { previousTeachers };
    },
    onSuccess: (teacher, { active }) => {
      const roleLabel = teacher.role === "MANAGER" ? "Manager" : "Teacher";
      const roleObject = teacher.role === "MANAGER" ? "manager" : "teacher";

      showEmailAwareSuccessToast(teacher, {
        success: active ? `${roleLabel} activated.` : `${roleLabel} deactivated.`,
        emailSuccess: active
          ? `${roleLabel} activated. Status change notification has been emailed to the ${roleObject}.`
          : `${roleLabel} deactivated. Status change notification has been emailed to the ${roleObject}.`,
        emailFailure: active
          ? `${roleLabel} activated, but email notification could not be sent.`
          : `${roleLabel} deactivated, but email notification could not be sent.`,
      });
    },
    onError: (error, _, context) => {
      queryClient.setQueryData(queryKeys.teachers, context?.previousTeachers);
      toast.error(getApiErrorMessage(error, "Unable to update teacher status."));
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.teachers });
    },
  });
}
