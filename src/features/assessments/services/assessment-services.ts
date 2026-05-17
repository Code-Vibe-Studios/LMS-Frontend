"use client";

import { assessmentApi } from "@/features/assessments/api/assessment-api";
import type {
  AssessmentUpsertPayload,
  BulkPublishResultsPayload,
  CloseAssessmentPayload,
  EvaluateAttemptPayload,
  PublishAssessmentPayload,
  PublishResultPayload,
  SaveAttemptAnswerPayload,
  StudentAssessmentFilters,
  TeacherAssessmentFilters,
  TeacherSubmissionFilters,
} from "@/features/assessments/types/assessment";

export async function createAssessment(payload: AssessmentUpsertPayload) {
  return assessmentApi.createTeacherAssessment(payload);
}

export async function updateAssessment(assessmentId: number, payload: AssessmentUpsertPayload) {
  return assessmentApi.updateTeacherAssessment(assessmentId, payload);
}

export async function publishAssessment(assessmentId: number, payload?: PublishAssessmentPayload) {
  return assessmentApi.publishTeacherAssessment(assessmentId, payload);
}

export async function closeAssessment(assessmentId: number, payload?: CloseAssessmentPayload) {
  return assessmentApi.closeTeacherAssessment(assessmentId, payload);
}

export async function archiveAssessment(assessmentId: number) {
  return assessmentApi.archiveTeacherAssessment(assessmentId);
}

export async function duplicateAssessment(assessmentId: number) {
  return assessmentApi.duplicateTeacherAssessment(assessmentId);
}

export async function getTeacherAssessments(filters: TeacherAssessmentFilters = {}) {
  return assessmentApi.listTeacherAssessments(filters);
}

export async function getStudentAssessments(filters: StudentAssessmentFilters = {}) {
  return assessmentApi.listStudentAssessments(filters);
}

export async function getAssessmentDetails(assessmentId: number) {
  return assessmentApi.getTeacherAssessment(assessmentId);
}

export async function startAttempt(assessmentId: number) {
  return assessmentApi.startStudentAttempt(assessmentId);
}

export async function saveAnswer(assessmentId: number, attemptId: number, payload: SaveAttemptAnswerPayload) {
  return assessmentApi.saveStudentAnswer(assessmentId, attemptId, payload);
}

export async function submitAttempt(assessmentId: number, attemptId: number) {
  return assessmentApi.submitStudentAttempt(assessmentId, attemptId);
}

export async function getAttemptDetails(attemptId: number) {
  return assessmentApi.getStudentAttemptDetails(attemptId);
}

export async function getStudentResult(assessmentId: number) {
  return assessmentApi.getStudentResult(assessmentId);
}

export async function getSubmissions(assessmentId: number, filters: TeacherSubmissionFilters = {}) {
  return assessmentApi.listTeacherSubmissions(assessmentId, filters);
}

export async function evaluateAttempt(assessmentId: number, attemptId: number, payload: EvaluateAttemptPayload) {
  return assessmentApi.saveTeacherEvaluation(assessmentId, attemptId, payload);
}

export async function publishResult(
  assessmentId: number,
  attemptId: number,
  payload?: PublishResultPayload,
) {
  return assessmentApi.publishTeacherResult(assessmentId, attemptId, payload);
}

export async function bulkPublishResults(assessmentId: number, payload?: BulkPublishResultsPayload) {
  return assessmentApi.releaseTeacherResults(assessmentId, payload);
}

export async function getAssessmentAnalytics(assessmentId: number) {
  return assessmentApi.getTeacherAssessmentAnalytics(assessmentId);
}
