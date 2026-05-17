"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { assessmentApi } from "@/features/assessments/api/assessment-api";
import type {
  AssessmentUpsertPayload,
  BulkPublishResultsPayload,
  CloseAssessmentPayload,
  EmailNotificationRequest,
  EvaluateAttemptPayload,
  InstituteAssessmentFilters,
  PublishAssessmentPayload,
  PublishResultPayload,
  SaveAttemptAnswerPayload,
  StudentAssessmentFilters,
  TeacherAssessmentFilters,
  TeacherSubmissionFilters,
} from "@/features/assessments/types/assessment";
import { getApiErrorMessage } from "@/lib/api/client";
import { showEmailAwareSuccessToast } from "@/lib/api/email-notifications";
import { queryKeys } from "@/lib/api/queryKeys";

function invalidateTeacherAssessmentQueries(queryClient: ReturnType<typeof useQueryClient>) {
  queryClient.invalidateQueries({ queryKey: queryKeys.teacherAssessmentsRoot, refetchType: "active" });
  queryClient.invalidateQueries({ queryKey: queryKeys.teacherAssessmentDetails, refetchType: "active" });
  queryClient.invalidateQueries({ queryKey: queryKeys.teacherAssessmentAnalytics, refetchType: "active" });
  queryClient.invalidateQueries({ queryKey: queryKeys.teacherAssessmentSubmissions, refetchType: "active" });
  queryClient.invalidateQueries({ queryKey: queryKeys.teacherAssessmentAttempts, refetchType: "active" });
  queryClient.invalidateQueries({ queryKey: queryKeys.teacherAssessmentAttemptsById, refetchType: "active" });
}

function invalidateStudentAssessmentQueries(queryClient: ReturnType<typeof useQueryClient>) {
  queryClient.invalidateQueries({ queryKey: queryKeys.studentAssessmentsRoot, refetchType: "active" });
  queryClient.invalidateQueries({ queryKey: queryKeys.studentAssessmentDetails, refetchType: "active" });
  queryClient.invalidateQueries({ queryKey: queryKeys.studentAssessmentAttempts, refetchType: "active" });
  queryClient.invalidateQueries({ queryKey: queryKeys.studentAssessmentAttemptsById, refetchType: "active" });
  queryClient.invalidateQueries({ queryKey: queryKeys.studentAssessmentResults, refetchType: "active" });
}

function invalidateAdminAssessmentQueries(queryClient: ReturnType<typeof useQueryClient>) {
  queryClient.invalidateQueries({ queryKey: queryKeys.adminAssessmentsRoot, refetchType: "active" });
  queryClient.invalidateQueries({ queryKey: queryKeys.adminAssessmentDetails, refetchType: "active" });
  queryClient.invalidateQueries({ queryKey: queryKeys.adminAssessmentAnalytics, refetchType: "active" });
}

function invalidateAllAssessmentQueries(queryClient: ReturnType<typeof useQueryClient>) {
  invalidateTeacherAssessmentQueries(queryClient);
  invalidateStudentAssessmentQueries(queryClient);
  invalidateAdminAssessmentQueries(queryClient);
}

export function useTeacherAssessments(filters: TeacherAssessmentFilters = {}) {
  return useQuery({
    queryKey: queryKeys.teacherAssessmentList(filters),
    queryFn: () => assessmentApi.listTeacherAssessments(filters),
    placeholderData: (previousData) => previousData,
  });
}

export function useTeacherAssessment(assessmentId: number, enabled = true) {
  return useQuery({
    queryKey: queryKeys.teacherAssessmentDetail(assessmentId),
    queryFn: () => assessmentApi.getTeacherAssessment(assessmentId),
    enabled: enabled && Number.isFinite(assessmentId) && assessmentId > 0,
  });
}

export function useTeacherAssessmentAnalytics(assessmentId: number, enabled = true) {
  return useQuery({
    queryKey: queryKeys.teacherAssessmentAnalyticsDetail(assessmentId),
    queryFn: () => assessmentApi.getTeacherAssessmentAnalytics(assessmentId),
    enabled: enabled && Number.isFinite(assessmentId) && assessmentId > 0,
  });
}

function normalizeAssessmentActionInput<TPayload extends object>(
  input: number | { assessmentId: number; payload?: TPayload },
) {
  if (typeof input === "number") {
    return { assessmentId: input, payload: undefined as TPayload | undefined };
  }

  return input;
}

export function useCreateAssessmentMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: AssessmentUpsertPayload) => assessmentApi.createTeacherAssessment(payload),
    onSuccess: (assessment) => {
      showEmailAwareSuccessToast(assessment, {
        success: "Assessment created. Assigned students will be notified by email after publishing.",
        emailSuccess: "Assessment created. Assigned students have been notified by email.",
        emailFailure: "Assessment created, but email notification could not be sent.",
      });
      queryClient.setQueryData(queryKeys.teacherAssessmentDetail(assessment.id), assessment);
      invalidateAllAssessmentQueries(queryClient);
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Unable to create this assessment."));
    },
  });
}

export function useUpdateAssessmentMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ assessmentId, payload }: { assessmentId: number; payload: AssessmentUpsertPayload }) =>
      assessmentApi.updateTeacherAssessment(assessmentId, payload),
    onSuccess: (assessment) => {
      showEmailAwareSuccessToast(assessment, {
        success: "Assessment updated.",
      });
      queryClient.setQueryData(queryKeys.teacherAssessmentDetail(assessment.id), assessment);
      invalidateAllAssessmentQueries(queryClient);
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Unable to update this assessment."));
    },
  });
}

export function usePublishAssessmentMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: number | { assessmentId: number; payload?: PublishAssessmentPayload }) => {
      const { assessmentId, payload } = normalizeAssessmentActionInput<PublishAssessmentPayload>(input);
      return assessmentApi.publishTeacherAssessment(assessmentId, payload);
    },
    onSuccess: (assessment) => {
      showEmailAwareSuccessToast(assessment, {
        success: "Assessment published successfully.",
        emailSuccess: "Assessment published successfully. Assigned students have been notified by email.",
        emailFailure: "Assessment published successfully, but email notification could not be sent.",
      });
      queryClient.setQueryData(queryKeys.teacherAssessmentDetail(assessment.id), assessment);
      invalidateAllAssessmentQueries(queryClient);
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Unable to publish this assessment."));
    },
  });
}

export function useCloseAssessmentMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: number | { assessmentId: number; payload?: CloseAssessmentPayload }) => {
      const { assessmentId, payload } = normalizeAssessmentActionInput<CloseAssessmentPayload>(input);
      return assessmentApi.closeTeacherAssessment(assessmentId, payload);
    },
    onSuccess: (assessment) => {
      showEmailAwareSuccessToast(assessment, {
        success: "Assessment closed.",
      });
      queryClient.setQueryData(queryKeys.teacherAssessmentDetail(assessment.id), assessment);
      invalidateAllAssessmentQueries(queryClient);
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Unable to close this assessment."));
    },
  });
}

export function useArchiveAssessmentMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (assessmentId: number) => assessmentApi.archiveTeacherAssessment(assessmentId),
    onSuccess: (assessment) => {
      showEmailAwareSuccessToast(assessment, {
        success: "Assessment archived.",
      });
      queryClient.setQueryData(queryKeys.teacherAssessmentDetail(assessment.id), assessment);
      invalidateAllAssessmentQueries(queryClient);
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Unable to archive this assessment."));
    },
  });
}

export function useDuplicateAssessmentMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (assessmentId: number) => assessmentApi.duplicateTeacherAssessment(assessmentId),
    onSuccess: (assessment) => {
      showEmailAwareSuccessToast(assessment, {
        success: "Assessment duplicated as a draft.",
      });
      queryClient.setQueryData(queryKeys.teacherAssessmentDetail(assessment.id), assessment);
      invalidateAllAssessmentQueries(queryClient);
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Unable to duplicate this assessment."));
    },
  });
}

export function useTeacherSubmissions(assessmentId: number, filters: TeacherSubmissionFilters = {}) {
  return useQuery({
    queryKey: queryKeys.teacherAssessmentSubmissionList(assessmentId, filters),
    queryFn: () => assessmentApi.listTeacherSubmissions(assessmentId, filters),
    enabled: Number.isFinite(assessmentId) && assessmentId > 0,
    placeholderData: (previousData) => previousData,
  });
}

export function useTeacherSubmissionAttempt(assessmentId: number, attemptId: number, enabled = true) {
  return useQuery({
    queryKey: queryKeys.teacherAssessmentAttempt(assessmentId, attemptId),
    queryFn: () => assessmentApi.getTeacherSubmissionAttempt(assessmentId, attemptId),
    enabled: enabled && Number.isFinite(assessmentId) && assessmentId > 0 && Number.isFinite(attemptId) && attemptId > 0,
  });
}

export function useTeacherAttemptById(attemptId: number, enabled = true) {
  return useQuery({
    queryKey: queryKeys.teacherAssessmentAttemptById(attemptId),
    queryFn: () => assessmentApi.getTeacherAttemptById(attemptId),
    enabled: enabled && Number.isFinite(attemptId) && attemptId > 0,
  });
}

export function useSaveEvaluationMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      assessmentId,
      attemptId,
      payload,
    }: {
      assessmentId: number;
      attemptId: number;
      payload: EvaluateAttemptPayload;
    }) => assessmentApi.saveTeacherEvaluation(assessmentId, attemptId, payload),
    onSuccess: (attempt) => {
      showEmailAwareSuccessToast(attempt, {
        success: "Evaluation saved.",
      });
      queryClient.setQueryData(
        queryKeys.teacherAssessmentAttempt(attempt.assessmentId, attempt.attemptId),
        attempt,
      );
      invalidateAllAssessmentQueries(queryClient);
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Unable to save this evaluation."));
    },
  });
}

export function useFinalizeEvaluationMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ assessmentId, attemptId }: { assessmentId: number; attemptId: number }) =>
      assessmentApi.finalizeTeacherEvaluation(assessmentId, attemptId),
    onSuccess: (attempt) => {
      showEmailAwareSuccessToast(attempt, {
        success: "Evaluation finalized.",
      });
      queryClient.setQueryData(
        queryKeys.teacherAssessmentAttempt(attempt.assessmentId, attempt.attemptId),
        attempt,
      );
      invalidateAllAssessmentQueries(queryClient);
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Unable to finalize this evaluation."));
    },
  });
}

export function useReleaseResultsMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: number | { assessmentId: number; payload?: BulkPublishResultsPayload }) => {
      const { assessmentId, payload } = normalizeAssessmentActionInput<BulkPublishResultsPayload>(input);
      return assessmentApi.releaseTeacherResults(assessmentId, payload);
    },
    onSuccess: (assessment) => {
      showEmailAwareSuccessToast(assessment, {
        success: "Results released.",
        emailSuccess: "Results released. Students have been notified by email.",
        emailFailure: "Results released, but email notification could not be sent.",
      });
      queryClient.setQueryData(queryKeys.teacherAssessmentDetail(assessment.id), assessment);
      invalidateAllAssessmentQueries(queryClient);
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Unable to release these results."));
    },
  });
}

export function usePublishResultMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      assessmentId,
      attemptId,
      payload,
    }: {
      assessmentId: number;
      attemptId: number;
      payload?: PublishResultPayload;
    }) => assessmentApi.publishTeacherResult(assessmentId, attemptId, payload),
    onSuccess: (attempt) => {
      showEmailAwareSuccessToast(attempt, {
        success: "Result published.",
        emailSuccess: "Result published and email notification queued.",
        emailFailure: "Result published, but email notification could not be queued.",
      });
      queryClient.setQueryData(
        queryKeys.teacherAssessmentAttempt(attempt.assessmentId, attempt.attemptId),
        attempt,
      );
      queryClient.setQueryData(queryKeys.teacherAssessmentAttemptById(attempt.attemptId), attempt);
      invalidateAllAssessmentQueries(queryClient);
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Unable to publish this result."));
    },
  });
}

export function useSendEvaluationReminderMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ assessmentId, payload }: { assessmentId: number; payload?: EmailNotificationRequest }) =>
      assessmentApi.sendEvaluationReminder(assessmentId, payload),
    onSuccess: (assessment) => {
      showEmailAwareSuccessToast(assessment, {
        success: "Reminder request submitted.",
        emailSuccess: "Reminder emails have been queued.",
        emailFailure: "Reminder request was saved, but emails could not be queued.",
      });
      queryClient.setQueryData(queryKeys.teacherAssessmentDetail(assessment.id), assessment);
      invalidateAllAssessmentQueries(queryClient);
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Unable to send reminder emails right now."));
    },
  });
}

export function useStudentAssessments(filters: StudentAssessmentFilters = {}) {
  return useQuery({
    queryKey: queryKeys.studentAssessmentList(filters),
    queryFn: () => assessmentApi.listStudentAssessments(filters),
    placeholderData: (previousData) => previousData,
  });
}

export function useStudentAssessment(assessmentId: number, enabled = true) {
  return useQuery({
    queryKey: queryKeys.studentAssessmentDetail(assessmentId),
    queryFn: () => assessmentApi.getStudentAssessment(assessmentId),
    enabled: enabled && Number.isFinite(assessmentId) && assessmentId > 0,
  });
}

export function useStartAssessmentAttemptMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (assessmentId: number) => assessmentApi.startStudentAttempt(assessmentId),
    onSuccess: (attempt) => {
      toast.success("Assessment attempt started.");
      queryClient.setQueryData(queryKeys.studentAssessmentAttempt(attempt.assessmentId), attempt);
      invalidateStudentAssessmentQueries(queryClient);
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Unable to start this assessment."));
    },
  });
}

export function useStudentCurrentAttempt(assessmentId: number, enabled = true) {
  return useQuery({
    queryKey: queryKeys.studentAssessmentAttempt(assessmentId),
    queryFn: () => assessmentApi.getStudentCurrentAttempt(assessmentId),
    enabled: enabled && Number.isFinite(assessmentId) && assessmentId > 0,
    retry: false,
  });
}

export function useSaveStudentAnswerMutation(options?: { silent?: boolean }) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      assessmentId,
      attemptId,
      payload,
    }: {
      assessmentId: number;
      attemptId: number;
      payload: SaveAttemptAnswerPayload;
    }) => assessmentApi.saveStudentAnswer(assessmentId, attemptId, payload),
    onSuccess: (attempt) => {
      queryClient.setQueryData(queryKeys.studentAssessmentAttempt(attempt.assessmentId), attempt);
    },
    onError: (error) => {
      if (!options?.silent) {
        toast.error(getApiErrorMessage(error, "Unable to save this answer."));
      }
    },
  });
}

export function useSubmitAssessmentAttemptMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ assessmentId, attemptId }: { assessmentId: number; attemptId: number }) =>
      assessmentApi.submitStudentAttempt(assessmentId, attemptId),
    onSuccess: (attempt) => {
      toast.success("Assessment submitted.");
      queryClient.setQueryData(queryKeys.studentAssessmentAttempt(attempt.assessmentId), attempt);
      invalidateStudentAssessmentQueries(queryClient);
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Unable to submit this assessment."));
    },
  });
}

export function useStudentAssessmentResult(assessmentId: number, enabled = true) {
  return useQuery({
    queryKey: queryKeys.studentAssessmentResult(assessmentId),
    queryFn: () => assessmentApi.getStudentResult(assessmentId),
    enabled: enabled && Number.isFinite(assessmentId) && assessmentId > 0,
    retry: false,
  });
}

export function useStudentAttemptDetails(attemptId: number, enabled = true) {
  return useQuery({
    queryKey: queryKeys.studentAssessmentAttemptById(attemptId),
    queryFn: () => assessmentApi.getStudentAttemptDetails(attemptId),
    enabled: enabled && Number.isFinite(attemptId) && attemptId > 0,
    retry: false,
  });
}

export function useStudentResultByAttempt(attemptId: number, enabled = true) {
  return useQuery({
    queryKey: queryKeys.studentAssessmentResultByAttempt(attemptId),
    queryFn: () => assessmentApi.getStudentResultByAttempt(attemptId),
    enabled: enabled && Number.isFinite(attemptId) && attemptId > 0,
    retry: false,
  });
}

export function useInstituteAssessments(filters: InstituteAssessmentFilters = {}) {
  return useQuery({
    queryKey: queryKeys.adminAssessmentList(filters),
    queryFn: () => assessmentApi.listInstituteAssessments(filters),
    placeholderData: (previousData) => previousData,
  });
}

export function useInstituteAssessment(assessmentId: number, enabled = true) {
  return useQuery({
    queryKey: queryKeys.adminAssessmentDetail(assessmentId),
    queryFn: () => assessmentApi.getInstituteAssessment(assessmentId),
    enabled: enabled && Number.isFinite(assessmentId) && assessmentId > 0,
  });
}

export function useInstituteAssessmentAnalytics(filters: InstituteAssessmentFilters = {}, enabled = true) {
  return useQuery({
    queryKey: [...queryKeys.adminAssessmentAnalytics, filters] as const,
    queryFn: () => assessmentApi.getInstituteAssessmentAnalytics(filters),
    enabled,
  });
}

// Contract-friendly aliases requested for assessment module integration
export const useAssessmentDetails = useTeacherAssessment;
export const useCreateAssessment = useCreateAssessmentMutation;
export const useUpdateAssessment = useUpdateAssessmentMutation;
export const usePublishAssessment = usePublishAssessmentMutation;
export const useStartAttempt = useStartAssessmentAttemptMutation;
export const useSaveAnswer = useSaveStudentAnswerMutation;
export const useSubmitAttempt = useSubmitAssessmentAttemptMutation;
export const useEvaluateAttempt = useSaveEvaluationMutation;
export const usePublishResult = usePublishResultMutation;
export const useAssessmentAnalytics = useTeacherAssessmentAnalytics;
