"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { getApiErrorMessage } from "@/lib/api/client";
import { showEmailAwareSuccessToast } from "@/lib/api/email-notifications";
import { queryKeys } from "@/lib/api/query-keys";
import { studentsService } from "@/lib/api/services";

export function useStudentsQuery() {
  return useQuery({
    queryKey: queryKeys.students,
    queryFn: studentsService.list,
  });
}

export const useStudents = useStudentsQuery;

export function useStudentOptionsQuery() {
  return useQuery({
    queryKey: queryKeys.studentOptions,
    queryFn: studentsService.listOptions,
  });
}

export function useCreateStudentMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: studentsService.create,
    onSuccess: (student) => {
      showEmailAwareSuccessToast(student, {
        success: "Student created successfully.",
        emailSuccess: "Student created successfully. Login details have been sent to the student by email.",
        emailFailure: "Student created successfully, but email notification could not be sent.",
      });
      queryClient.invalidateQueries({ queryKey: queryKeys.students });
      queryClient.invalidateQueries({ queryKey: queryKeys.studentOptions });
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Unable to create student."));
    },
  });
}
