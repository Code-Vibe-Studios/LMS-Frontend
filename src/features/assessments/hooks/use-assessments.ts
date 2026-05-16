"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { assessmentApi } from "@/features/assessments/api/assessment-api";
import type {
  AssessmentUpsertPayload,
  EvaluateAttemptPayload,
  InstituteAssessmentFilters,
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
  queryClient.invalidateQueries({ queryKey: queryKeys.teacherAssessmentSubmissions, refetchType: "active" });
  queryClient.invalidateQueries({ queryKey: queryKeys.teacherAssessmentAttempts, refetchType: "active" });
}

function invalidateStudentAssessmentQueries(queryClient: ReturnType<typeof useQueryClient>) {
  queryClient.invalidateQueries({ queryKey: queryKeys.studentAssessmentsRoot, refetchType: "active" });
  queryClient.invalidateQueries({ queryKey: queryKeys.studentAssessmentDetails, refetchType: "active" });
  queryClient.invalidateQueries({ queryKey: queryKeys.studentAssessmentAttempts, refetchType: "active" });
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
    mutationFn: (assessmentId: number) => assessmentApi.publishTeacherAssessment(assessmentId),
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
    mutationFn: (assessmentId: number) => assessmentApi.closeTeacherAssessment(assessmentId),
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
    mutationFn: (assessmentId: number) => assessmentApi.releaseTeacherResults(assessmentId),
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
