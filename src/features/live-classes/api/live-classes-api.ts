"use client";

import { apiClient } from "@/lib/api/axios";
import { API_ENDPOINTS } from "@/lib/api/endpoints";
import { withEmailNotificationStatus } from "@/lib/api/email-notifications";
import {
  buildListParams,
  normalizeEntity,
  normalizePaginatedResponse,
} from "@/lib/api/helpers";
import type { PaginatedResponse } from "@/types/api";
import type {
  CreateLiveClassPayload,
  LiveClassListFilters,
  LiveClassScope,
  LiveClassSummaryResponse,
  MeetingScope,
  RecordingListFilters,
  RecordingResponse,
  TeacherParticipantEventPayload,
  TeacherRecordingEventPayload,
} from "@/features/live-classes/types/live-class";
import {
  liveClassesApiMappers,
  mapLiveClassBase,
  mapLiveClassDetail,
  mapMeetingPayload,
  mapParticipantEvent,
  mapPlaybackUrl,
  mapRecording,
} from "@/features/live-classes/api/live-classes-mappers";

function asRecord(value: unknown) {
  return value && typeof value === "object" ? (value as Record<string, unknown>) : {};
}

function readString(value: Record<string, unknown>, keys: string[], fallback = "") {
  for (const key of keys) {
    const candidate = value[key];

    if (typeof candidate === "string" && candidate.trim()) {
      return candidate;
    }

    if (typeof candidate === "number" && Number.isFinite(candidate)) {
      return String(candidate);
    }
  }

  return fallback;
}

function getLiveClassRootEndpoint(scope: LiveClassScope) {
  switch (scope) {
    case "teacher":
      return API_ENDPOINTS.liveClasses.teacher.root;
    case "student":
      return API_ENDPOINTS.liveClasses.student.root;
    default:
      return API_ENDPOINTS.liveClasses.instituteAdmin.root;
  }
}

function getLiveClassDetailEndpoint(scope: LiveClassScope, sessionId: string) {
  switch (scope) {
    case "teacher":
      return API_ENDPOINTS.liveClasses.teacher.detail(sessionId);
    case "student":
      return API_ENDPOINTS.liveClasses.student.detail(sessionId);
    default:
      return API_ENDPOINTS.liveClasses.instituteAdmin.detail(sessionId);
  }
}

function getMeetingEndpoint(scope: MeetingScope, sessionId: string) {
  return scope === "teacher"
    ? API_ENDPOINTS.liveClasses.teacher.meeting(sessionId)
    : API_ENDPOINTS.liveClasses.student.meeting(sessionId);
}

function parseContentDispositionFileName(headerValue?: string | null) {
  if (!headerValue) {
    return null;
  }

  const utfMatch = headerValue.match(/filename\*=UTF-8''([^;]+)/i);

  if (utfMatch?.[1]) {
    return decodeURIComponent(utfMatch[1]);
  }

  const simpleMatch = headerValue.match(/filename="?([^"]+)"?/i);
  return simpleMatch?.[1] ?? null;
}

export const liveClassesApi = {
  async listLiveClasses(scope: LiveClassScope, filters: LiveClassListFilters = {}): Promise<PaginatedResponse<LiveClassSummaryResponse>> {
    const response = await apiClient.get(getLiveClassRootEndpoint(scope), {
      params: buildListParams({
        status: filters.status === "ALL" ? undefined : filters.status,
        batchId: filters.batchId,
        courseId: filters.courseId,
      }),
    });
    const normalized = normalizePaginatedResponse<unknown>(response.data);

    return {
      ...normalized,
      items: normalized.items.map(mapLiveClassBase),
    };
  },
  async getLiveClass(scope: LiveClassScope, sessionId: string) {
    const response = await apiClient.get(getLiveClassDetailEndpoint(scope, sessionId));
    return mapLiveClassDetail(normalizeEntity(response.data));
  },
  async createLiveClass(payload: CreateLiveClassPayload) {
    const response = await apiClient.post(API_ENDPOINTS.liveClasses.instituteAdmin.root, {
      courseId: payload.courseId,
      batchId: payload.batchId,
      hostTeacherId: payload.hostTeacherId,
      title: payload.title,
      description: payload.description,
      scheduledStartAt: payload.scheduledStartAt,
      scheduledEndAt: payload.scheduledEndAt,
      autoRecordingEnabled: payload.autoRecordEnabled,
      attendanceRequired: payload.attendanceRequired,
    });
    return withEmailNotificationStatus(mapLiveClassDetail(normalizeEntity(response.data)), response.data);
  },
  async cancelLiveClass(sessionId: string) {
    const response = await apiClient.patch(API_ENDPOINTS.liveClasses.instituteAdmin.cancel(sessionId));
    return withEmailNotificationStatus(mapLiveClassDetail(normalizeEntity(response.data)), response.data);
  },
  async startLiveClass(sessionId: string) {
    const response = await apiClient.post(API_ENDPOINTS.liveClasses.teacher.start(sessionId));
    return withEmailNotificationStatus(mapLiveClassDetail(normalizeEntity(response.data)), response.data);
  },
  async endLiveClass(scope: Extract<LiveClassScope, "institute-admin" | "teacher">, sessionId: string, reason?: string) {
    const endpoint =
      scope === "teacher"
        ? API_ENDPOINTS.liveClasses.teacher.end(sessionId)
        : API_ENDPOINTS.liveClasses.instituteAdmin.end(sessionId);
    const response = await apiClient.patch(endpoint, reason ? { reason } : undefined);
    return withEmailNotificationStatus(mapLiveClassDetail(normalizeEntity(response.data)), response.data);
  },
  async getMeetingPayload(scope: MeetingScope, sessionId: string) {
    const response = await apiClient.get(getMeetingEndpoint(scope, sessionId));
    return mapMeetingPayload(response.data);
  },
  async recordTeacherParticipantEvent(sessionId: string, payload: TeacherParticipantEventPayload) {
    const response = await apiClient.post(API_ENDPOINTS.liveClasses.teacher.events(sessionId), payload);
    const value = asRecord(normalizeEntity(response.data));

    return {
      sessionId: readString(value, ["sessionId", "id"], sessionId),
      eventType: readString(value, ["eventType"], payload.eventType),
    };
  },
  async recordTeacherRecordingEvent(sessionId: string, payload: TeacherRecordingEventPayload) {
    const response = await apiClient.post(API_ENDPOINTS.liveClasses.teacher.recordingEvents(sessionId), payload);
    const value = asRecord(normalizeEntity(response.data));

    return {
      sessionId: readString(value, ["sessionId", "id"], sessionId),
      eventType: readString(value, ["eventType"], payload.eventType),
      roomName: readString(value, ["roomName"], payload.roomName),
    };
  },
  async studentJoinLiveClass(sessionId: string) {
    const response = await apiClient.post(API_ENDPOINTS.liveClasses.student.join(sessionId));
    const value = asRecord(normalizeEntity(response.data));

    return {
      sessionId: readString(value, ["sessionId", "id"], sessionId),
      event: "JOIN" as const,
    };
  },
  async studentLeaveLiveClass(sessionId: string) {
    const response = await apiClient.post(API_ENDPOINTS.liveClasses.student.leave(sessionId));
    const value = asRecord(normalizeEntity(response.data));

    return {
      sessionId: readString(value, ["sessionId", "id"], sessionId),
      event: "LEAVE" as const,
    };
  },
  async downloadAttendance(sessionId: string) {
    const response = await apiClient.get(API_ENDPOINTS.liveClasses.instituteAdmin.attendance(sessionId), {
      responseType: "blob",
    });
    const fileName =
      parseContentDispositionFileName(response.headers["content-disposition"]) ??
      `live-class-${sessionId}-attendance.xlsx`;

    return {
      fileName,
      blob: response.data as Blob,
    };
  },
  async listRecordings(filters: RecordingListFilters = {}): Promise<PaginatedResponse<RecordingResponse>> {
    const response = await apiClient.get(API_ENDPOINTS.liveClasses.student.recordingsRoot, {
      params: buildListParams({
        batchId: filters.batchId,
        courseId: filters.courseId,
      }),
    });
    const normalized = normalizePaginatedResponse<unknown>(response.data);
    const items = normalized.items
      .map(mapRecording)
      .filter((recording) => recording.visibleToStudents && recording.status === "AVAILABLE");

    return {
      ...normalized,
      items,
      meta: {
        ...normalized.meta,
        total: items.length,
        totalPages: items.length > 0 ? Math.max(1, normalized.meta.totalPages) : 0,
      },
    };
  },
  async getRecording(recordingId: string) {
    const response = await apiClient.get(API_ENDPOINTS.liveClasses.student.recording(recordingId));
    return mapRecording(normalizeEntity(response.data));
  },
  async getPlaybackUrl(recordingId: string) {
    const response = await apiClient.get(API_ENDPOINTS.liveClasses.student.playbackUrl(recordingId));
    return mapPlaybackUrl(response.data, recordingId);
  },
};

export { liveClassesApiMappers, mapParticipantEvent };
