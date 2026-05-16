"use client";

import { apiClient } from "@/lib/api/axios";
import { API_ENDPOINTS } from "@/lib/api/endpoints";
import { withEmailNotificationStatus } from "@/lib/api/email-notifications";
import { buildListParams, normalizeEntity, normalizePaginatedResponse } from "@/lib/api/helpers";
import type { PaginatedResponse } from "@/types/api";
import type {
  AssessmentAnalyticsSummary,
  AssessmentAttempt,
  AssessmentDetail,
  AssessmentResult,
  AssessmentSubmissionSummary,
  AssessmentSummary,
  AssessmentUpsertPayload,
  EvaluateAttemptPayload,
  InstituteAssessmentFilters,
  SaveAttemptAnswerPayload,
  StudentAssessmentFilters,
  TeacherAssessmentFilters,
  TeacherSubmissionFilters,
} from "@/features/assessments/types/assessment";
import {
  mapAnalyticsSummary,
  mapAssessmentDetail,
  mapAssessmentSummary,
  mapAttempt,
  mapResult,
  mapSubmissionSummary,
} from "@/features/assessments/api/assessment-mappers";

function normalizeListPage(page?: number) {
  if (!page || page <= 0) {
    return undefined;
  }

  return page - 1;
}

function buildAssessmentListParams(
  filters: TeacherAssessmentFilters | StudentAssessmentFilters | InstituteAssessmentFilters = {},
) {
  return buildListParams({
    page: normalizeListPage(filters.page),
    size: filters.pageSize,
    title: filters.search,
    search: filters.search,
    status: filters.status && filters.status !== "ALL" ? filters.status : undefined,
    type: "type" in filters && filters.type && filters.type !== "ALL" ? filters.type : undefined,
    assessmentType: "type" in filters && filters.type && filters.type !== "ALL" ? filters.type : undefined,
    courseId: filters.courseId,
    batchId: filters.batchId,
    teacherId: "teacherId" in filters ? filters.teacherId : undefined,
  });
}

function buildSubmissionParams(filters: TeacherSubmissionFilters = {}) {
  return buildListParams({
    page: normalizeListPage(filters.page),
    size: filters.pageSize,
    search: filters.search,
    title: filters.search,
    status: filters.status && filters.status !== "ALL" ? filters.status : undefined,
  });
}

function mapAssessmentSummaryPage(payload: unknown): PaginatedResponse<AssessmentSummary> {
  const normalized = normalizePaginatedResponse<unknown>(payload);

  return {
    ...normalized,
    items: normalized.items.map(mapAssessmentSummary),
  };
}

function mapSubmissionPage(payload: unknown): PaginatedResponse<AssessmentSubmissionSummary> {
  const normalized = normalizePaginatedResponse<unknown>(payload);

  return {
    ...normalized,
    items: normalized.items.map(mapSubmissionSummary),
  };
}

export const assessmentApi = {
  async listTeacherAssessments(filters: TeacherAssessmentFilters = {}) {
    const response = await apiClient.get(API_ENDPOINTS.assessments.teacher.root, {
      params: buildAssessmentListParams(filters),
    });

    return mapAssessmentSummaryPage(response.data);
  },
  async getTeacherAssessment(assessmentId: number) {
    const response = await apiClient.get(API_ENDPOINTS.assessments.teacher.detail(assessmentId));
    return mapAssessmentDetail(response.data);
  },
  async createTeacherAssessment(payload: AssessmentUpsertPayload) {
    const response = await apiClient.post(API_ENDPOINTS.assessments.teacher.root, payload);
    return withEmailNotificationStatus(mapAssessmentDetail(response.data), response.data);
  },
  async updateTeacherAssessment(assessmentId: number, payload: AssessmentUpsertPayload) {
    const response = await apiClient.put(API_ENDPOINTS.assessments.teacher.detail(assessmentId), payload);
    return withEmailNotificationStatus(mapAssessmentDetail(response.data), response.data);
  },
  async publishTeacherAssessment(assessmentId: number) {
    const response = await apiClient.patch(API_ENDPOINTS.assessments.teacher.publish(assessmentId));
    return withEmailNotificationStatus(mapAssessmentDetail(response.data), response.data);
  },
  async closeTeacherAssessment(assessmentId: number) {
    const response = await apiClient.patch(API_ENDPOINTS.assessments.teacher.close(assessmentId));
    return withEmailNotificationStatus(mapAssessmentDetail(response.data), response.data);
  },
  async listTeacherSubmissions(assessmentId: number, filters: TeacherSubmissionFilters = {}) {
    const response = await apiClient.get(API_ENDPOINTS.assessments.teacher.submissions(assessmentId), {
      params: buildSubmissionParams(filters),
    });

    return mapSubmissionPage(response.data);
  },
  async getTeacherSubmissionAttempt(assessmentId: number, attemptId: number) {
    const response = await apiClient.get(API_ENDPOINTS.assessments.teacher.submissionDetail(assessmentId, attemptId));
    return mapAttempt(response.data);
  },
  async saveTeacherEvaluation(assessmentId: number, attemptId: number, payload: EvaluateAttemptPayload) {
    const response = await apiClient.put(
      API_ENDPOINTS.assessments.teacher.evaluateSubmission(assessmentId, attemptId),
      payload,
    );

    return withEmailNotificationStatus(mapAttempt(response.data), response.data);
  },
  async finalizeTeacherEvaluation(assessmentId: number, attemptId: number) {
    const response = await apiClient.patch(
      API_ENDPOINTS.assessments.teacher.finalizeEvaluation(assessmentId, attemptId),
    );

    return withEmailNotificationStatus(mapAttempt(response.data), response.data);
  },
  async releaseTeacherResults(assessmentId: number) {
    const response = await apiClient.patch(API_ENDPOINTS.assessments.teacher.releaseResults(assessmentId));
    return withEmailNotificationStatus(mapAssessmentDetail(response.data), response.data);
  },
  async listStudentAssessments(filters: StudentAssessmentFilters = {}) {
    const response = await apiClient.get(API_ENDPOINTS.assessments.student.root, {
      params: buildAssessmentListParams(filters),
    });

    return mapAssessmentSummaryPage(response.data);
  },
  async getStudentAssessment(assessmentId: number) {
    const response = await apiClient.get(API_ENDPOINTS.assessments.student.detail(assessmentId));
    return mapAssessmentDetail(response.data);
  },
  async startStudentAttempt(assessmentId: number) {
    const response = await apiClient.post(API_ENDPOINTS.assessments.student.startAttempt(assessmentId));
    return mapAttempt(response.data);
  },
  async getStudentCurrentAttempt(assessmentId: number) {
    const response = await apiClient.get(API_ENDPOINTS.assessments.student.currentAttempt(assessmentId));
    return mapAttempt(response.data);
  },
  async saveStudentAnswer(assessmentId: number, attemptId: number, payload: SaveAttemptAnswerPayload) {
    const response = await apiClient.put(API_ENDPOINTS.assessments.student.saveAnswer(assessmentId, attemptId), payload);
    return mapAttempt(response.data);
  },
  async submitStudentAttempt(assessmentId: number, attemptId: number) {
    const response = await apiClient.post(API_ENDPOINTS.assessments.student.submitAttempt(assessmentId, attemptId));
    return mapAttempt(response.data);
  },
  async getStudentResult(assessmentId: number) {
    const response = await apiClient.get(API_ENDPOINTS.assessments.student.result(assessmentId));
    return mapResult(response.data);
  },
  async listInstituteAssessments(filters: InstituteAssessmentFilters = {}) {
    const response = await apiClient.get(API_ENDPOINTS.assessments.instituteAdmin.root, {
      params: buildAssessmentListParams(filters),
    });

    return mapAssessmentSummaryPage(response.data);
  },
  async getInstituteAssessment(assessmentId: number) {
    const response = await apiClient.get(API_ENDPOINTS.assessments.instituteAdmin.detail(assessmentId));
    return mapAssessmentDetail(response.data);
  },
  async getInstituteAssessmentAnalytics(filters: InstituteAssessmentFilters = {}) {
    const response = await apiClient.get(API_ENDPOINTS.assessments.instituteAdmin.analytics, {
      params: buildAssessmentListParams(filters),
    });

    return mapAnalyticsSummary(normalizeEntity(response.data));
  },
};

export type {
  AssessmentAnalyticsSummary,
  AssessmentAttempt,
  AssessmentDetail,
  AssessmentResult,
  AssessmentSubmissionSummary,
  AssessmentSummary,
};
