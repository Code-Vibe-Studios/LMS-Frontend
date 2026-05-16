"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { getApiErrorMessage } from "@/lib/api/client";
import { showEmailAwareSuccessToast } from "@/lib/api/email-notifications";
import { queryKeys } from "@/lib/api/query-keys";
import { batchesService } from "@/lib/api/services";
import type { Batch, BatchStudent, BatchTeacher } from "@/types/entities";

function isValidBatchId(batchId: number) {
  return Number.isFinite(batchId) && batchId > 0;
}

function asSentence(message: string) {
  const trimmed = message.trim();
  return /[.!?]$/.test(trimmed) ? trimmed : `${trimmed}.`;
}

function trimTrailingPunctuation(message: string) {
  return message.trim().replace(/[.!?]+$/, "");
}

function updateBatchCounts(
  queryClient: ReturnType<typeof useQueryClient>,
  batchId: number,
  field: "assignedTeachersCount" | "assignedStudentsCount",
  delta: number,
) {
  queryClient.setQueryData<Batch | undefined>(queryKeys.batch(batchId), (previousBatch) =>
    previousBatch
      ? {
          ...previousBatch,
          [field]: Math.max(previousBatch[field] + delta, 0),
        }
      : previousBatch,
  );

  queryClient.setQueryData<Batch[]>(
    queryKeys.batches,
    (previousBatches = []) =>
      previousBatches.map((currentBatch) =>
        currentBatch.id === batchId
          ? {
              ...currentBatch,
              [field]: Math.max(currentBatch[field] + delta, 0),
            }
          : currentBatch,
      ),
  );
}

export function useBatchesQuery() {
  return useQuery({
    queryKey: queryKeys.batches,
    queryFn: batchesService.list,
  });
}

export const useBatches = useBatchesQuery;

export function useBatch(batchId: number) {
  const queryClient = useQueryClient();

  return useQuery({
    queryKey: queryKeys.batch(batchId),
    queryFn: () => batchesService.detail(batchId),
    enabled: isValidBatchId(batchId),
    initialData: () => queryClient.getQueryData<Batch[]>(queryKeys.batches)?.find((batch) => batch.id === batchId),
    initialDataUpdatedAt: () => queryClient.getQueryState(queryKeys.batches)?.dataUpdatedAt,
  });
}

export function useBatchTeachers(batchId: number) {
  return useQuery({
    queryKey: queryKeys.batchTeachers(batchId),
    queryFn: () => batchesService.listTeachers(batchId),
    enabled: isValidBatchId(batchId),
  });
}

export function useBatchStudents(batchId: number) {
  return useQuery({
    queryKey: queryKeys.batchStudents(batchId),
    queryFn: () => batchesService.listStudents(batchId),
    enabled: isValidBatchId(batchId),
  });
}

export function useCreateBatchMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: batchesService.create,
    onSuccess: () => {
      toast.success("Batch created successfully.");
      queryClient.invalidateQueries({ queryKey: queryKeys.batches });
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Unable to create batch."));
    },
  });
}

export function useAddBatchTeachers(batchId: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: Parameters<typeof batchesService.addTeachers>[1]) => batchesService.addTeachers(batchId, payload),
    onSuccess: (response) => {
      updateBatchCounts(queryClient, batchId, "assignedTeachersCount", response.data.addedCount);
      const successMessage = response.message || "Teachers assigned to batch successfully.";
      const successSentence = asSentence(successMessage);
      showEmailAwareSuccessToast(response, {
        success: successMessage,
        emailSuccess: `${successSentence} Assignment details have been emailed to the teachers.`,
        emailFailure: `${trimTrailingPunctuation(successMessage)}, but email notification could not be sent.`,
      });
      queryClient.invalidateQueries({ queryKey: queryKeys.batchTeachers(batchId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.batch(batchId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.batches });
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Unable to add teachers to this batch."));
    },
  });
}

export function useRemoveBatchTeacher(batchId: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (teacherId: number) => batchesService.removeTeacher(batchId, teacherId),
    onMutate: async (teacherId) => {
      await Promise.all([
        queryClient.cancelQueries({ queryKey: queryKeys.batchTeachers(batchId) }),
        queryClient.cancelQueries({ queryKey: queryKeys.batch(batchId) }),
        queryClient.cancelQueries({ queryKey: queryKeys.batches }),
      ]);

      const previousTeachers = queryClient.getQueryData<BatchTeacher[]>(queryKeys.batchTeachers(batchId));
      const previousBatch = queryClient.getQueryData<Batch>(queryKeys.batch(batchId));
      const previousBatches = queryClient.getQueryData<Batch[]>(queryKeys.batches);

      queryClient.setQueryData<BatchTeacher[]>(
        queryKeys.batchTeachers(batchId),
        (previousMembers = []) => previousMembers.filter((member) => member.teacherId !== teacherId),
      );
      updateBatchCounts(queryClient, batchId, "assignedTeachersCount", -1);

      return { previousTeachers, previousBatch, previousBatches };
    },
    onSuccess: (response) => {
      const successMessage = response.message || "Teacher removed from batch successfully.";
      const successSentence = asSentence(successMessage);
      showEmailAwareSuccessToast(response, {
        success: successMessage,
        emailSuccess: `${successSentence} Batch change notification has been emailed to the teacher.`,
        emailFailure: `${trimTrailingPunctuation(successMessage)}, but email notification could not be sent.`,
      });
    },
    onError: (error, _, context) => {
      queryClient.setQueryData(queryKeys.batchTeachers(batchId), context?.previousTeachers);
      queryClient.setQueryData(queryKeys.batch(batchId), context?.previousBatch);
      queryClient.setQueryData(queryKeys.batches, context?.previousBatches);
      toast.error(getApiErrorMessage(error, "Unable to remove teacher from this batch."));
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.batchTeachers(batchId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.batch(batchId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.batches });
    },
  });
}

export function useAddBatchStudents(batchId: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: Parameters<typeof batchesService.addStudents>[1]) => batchesService.addStudents(batchId, payload),
    onSuccess: (response) => {
      updateBatchCounts(queryClient, batchId, "assignedStudentsCount", response.data.addedCount);
      const successMessage = response.message || "Students assigned to batch successfully.";
      const successSentence = asSentence(successMessage);
      showEmailAwareSuccessToast(response, {
        success: successMessage,
        emailSuccess: `${successSentence} Class details have been emailed to the students.`,
        emailFailure: `${trimTrailingPunctuation(successMessage)}, but email notification could not be sent.`,
      });
      queryClient.invalidateQueries({ queryKey: queryKeys.batchStudents(batchId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.batch(batchId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.batches });
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Unable to add students to this batch."));
    },
  });
}

export function useRemoveBatchStudent(batchId: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (studentId: number) => batchesService.removeStudent(batchId, studentId),
    onMutate: async (studentId) => {
      await Promise.all([
        queryClient.cancelQueries({ queryKey: queryKeys.batchStudents(batchId) }),
        queryClient.cancelQueries({ queryKey: queryKeys.batch(batchId) }),
        queryClient.cancelQueries({ queryKey: queryKeys.batches }),
      ]);

      const previousStudents = queryClient.getQueryData<BatchStudent[]>(queryKeys.batchStudents(batchId));
      const previousBatch = queryClient.getQueryData<Batch>(queryKeys.batch(batchId));
      const previousBatches = queryClient.getQueryData<Batch[]>(queryKeys.batches);

      queryClient.setQueryData<BatchStudent[]>(
        queryKeys.batchStudents(batchId),
        (previousMembers = []) => previousMembers.filter((member) => member.studentId !== studentId),
      );
      updateBatchCounts(queryClient, batchId, "assignedStudentsCount", -1);

      return { previousStudents, previousBatch, previousBatches };
    },
    onSuccess: (response) => {
      const successMessage = response.message || "Student removed from batch successfully.";
      const successSentence = asSentence(successMessage);
      showEmailAwareSuccessToast(response, {
        success: successMessage,
        emailSuccess: `${successSentence} Batch change notification has been emailed to the student.`,
        emailFailure: `${trimTrailingPunctuation(successMessage)}, but email notification could not be sent.`,
      });
    },
    onError: (error, _, context) => {
      queryClient.setQueryData(queryKeys.batchStudents(batchId), context?.previousStudents);
      queryClient.setQueryData(queryKeys.batch(batchId), context?.previousBatch);
      queryClient.setQueryData(queryKeys.batches, context?.previousBatches);
      toast.error(getApiErrorMessage(error, "Unable to remove student from this batch."));
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.batchStudents(batchId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.batch(batchId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.batches });
    },
  });
}
