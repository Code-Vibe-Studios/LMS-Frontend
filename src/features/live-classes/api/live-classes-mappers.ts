import type {
  JitsiJoinPayload,
  LiveClassDetailResponse,
  LiveClassParticipantEvent,
  LiveClassProvider,
  LiveClassRole,
  LiveClassStatus,
  LiveClassSummaryResponse,
  PlaybackUrlResponse,
  RecordingResponse,
  RecordingStatus,
} from "../types/live-class.ts";
import { LIVE_CLASS_JITSI_DOMAIN, resolveLiveClassJitsiDomain } from "../constants.ts";

function asRecord(value: unknown) {
  return value && typeof value === "object" ? (value as Record<string, unknown>) : {};
}

function readRecord(value: Record<string, unknown>, keys: string[]) {
  for (const key of keys) {
    const candidate = value[key];

    if (candidate && typeof candidate === "object" && !Array.isArray(candidate)) {
      return candidate as Record<string, unknown>;
    }
  }

  return undefined;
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

function readNullableString(value: Record<string, unknown>, keys: string[]) {
  for (const key of keys) {
    const candidate = value[key];

    if (typeof candidate === "string" && candidate.trim()) {
      return candidate;
    }

    if (candidate === null) {
      return null;
    }
  }

  return undefined;
}

function readNumber(value: Record<string, unknown>, keys: string[], fallback = 0) {
  for (const key of keys) {
    const candidate = value[key];

    if (typeof candidate === "number" && Number.isFinite(candidate)) {
      return candidate;
    }

    if (typeof candidate === "string" && candidate.trim() && Number.isFinite(Number(candidate))) {
      return Number(candidate);
    }
  }

  return fallback;
}

function readOptionalNumber(value: Record<string, unknown>, keys: string[]) {
  for (const key of keys) {
    const candidate = value[key];

    if (candidate === null) {
      return null;
    }

    if (typeof candidate === "number" && Number.isFinite(candidate)) {
      return candidate;
    }

    if (typeof candidate === "string" && candidate.trim() && Number.isFinite(Number(candidate))) {
      return Number(candidate);
    }
  }

  return undefined;
}

function readBoolean(value: Record<string, unknown>, keys: string[], fallback = false) {
  for (const key of keys) {
    const candidate = value[key];

    if (typeof candidate === "boolean") {
      return candidate;
    }

    if (typeof candidate === "string") {
      if (candidate.toLowerCase() === "true") {
        return true;
      }

      if (candidate.toLowerCase() === "false") {
        return false;
      }
    }
  }

  return fallback;
}

function unwrapEntity(payload: unknown) {
  if (payload && typeof payload === "object" && !Array.isArray(payload)) {
    const data = payload as Record<string, unknown>;
    return data.data ?? data.item ?? payload;
  }

  return payload;
}

function parseLiveClassStatus(value: string): LiveClassStatus {
  const normalized = value.trim().toUpperCase();

  switch (normalized) {
    case "LIVE":
    case "COMPLETED":
    case "CANCELLED":
    case "FAILED":
      return normalized;
    default:
      return "SCHEDULED";
  }
}

function parseProvider(value: string): LiveClassProvider {
  return value.trim().toUpperCase() === "JITSI" ? "JITSI" : "JITSI";
}

function parseRecordingStatus(value: string): RecordingStatus {
  const normalized = value.trim().toUpperCase();

  switch (normalized) {
    case "RECORDING":
    case "PROCESSING":
    case "AVAILABLE":
    case "FAILED":
      return normalized;
    default:
      return "NOT_STARTED";
  }
}

function mapBatchSummary(payload: unknown) {
  const value = asRecord(payload);

  return {
    id: readNumber(value, ["id", "batchId"]),
    name: readString(value, ["name", "batchName"], "Batch"),
    courseId: readNumber(value, ["courseId"], 0) || null,
    courseTitle: readNullableString(value, ["courseTitle"]) ?? null,
  };
}

function mapTeacherSummary(payload: unknown) {
  const value = asRecord(payload);

  return {
    id: readNumber(value, ["id", "teacherId", "hostTeacherId"]),
    fullName: readString(value, ["fullName", "teacherName", "hostTeacherName"], "Teacher"),
    email: readNullableString(value, ["email", "teacherEmail", "hostTeacherEmail"]) ?? null,
  };
}

export function mapLiveClassBase(payload: unknown): LiveClassSummaryResponse {
  const value = asRecord(payload);
  const embeddedBatch = readRecord(value, ["batch", "batchSummary"]);
  const embeddedTeacher = readRecord(value, ["teacher", "teacherSummary", "hostTeacher"]);
  const courseId = readNumber(value, ["courseId"]);
  const courseTitle = readString(value, ["courseTitle"], "");
  const batch = mapBatchSummary(
    embeddedBatch ?? {
      batchId: readNumber(value, ["batchId"]),
      batchName: readString(value, ["batchName"], "Batch"),
      courseId,
      courseTitle,
    },
  );
  const teacher = mapTeacherSummary(
    embeddedTeacher ?? {
      teacherId: readNumber(value, ["teacherId", "hostTeacherId"]),
      teacherName: readString(value, ["teacherName", "hostTeacherName"], "Teacher"),
      teacherEmail: readNullableString(value, ["teacherEmail", "hostTeacherEmail"]) ?? null,
    },
  );

  return {
    sessionId: readString(value, ["sessionId", "id", "liveClassId"]),
    courseId,
    courseTitle,
    title: readString(value, ["title", "name"], "Untitled live class"),
    description: readNullableString(value, ["description"]) ?? "",
    batch,
    teacher,
    provider: parseProvider(readString(value, ["provider"], "JITSI")),
    scheduledStartAt: readString(value, ["scheduledStartAt", "startAt", "plannedStartAt"]),
    scheduledEndAt: readString(value, ["scheduledEndAt", "endAt", "plannedEndAt"]),
    actualStartAt: readNullableString(value, ["actualStartAt", "startedAt", "liveStartedAt"]) ?? null,
    actualEndAt: readNullableString(value, ["actualEndAt", "endedAt", "liveEndedAt"]) ?? null,
    status: parseLiveClassStatus(readString(value, ["status"], "SCHEDULED")),
    recordingStatus: parseRecordingStatus(readString(value, ["recordingStatus", "processingStatus"], "NOT_STARTED")),
    recordingProcessingStartedAt: readNullableString(value, ["recordingProcessingStartedAt"]) ?? null,
    recordingEstimatedAvailableAt: readNullableString(value, ["recordingEstimatedAvailableAt"]) ?? null,
    recordingAvailabilityEtaSeconds: readOptionalNumber(value, ["recordingAvailabilityEtaSeconds"]) ?? null,
    recordingProgressPercent: readOptionalNumber(value, ["recordingProgressPercent"]) ?? null,
    recordingStatusMessage: readNullableString(value, ["recordingStatusMessage"]) ?? null,
    recordingFailureReason: readNullableString(value, ["recordingFailureReason"]) ?? null,
    autoRecordEnabled: readBoolean(value, ["autoRecordEnabled", "recordingEnabled"], true),
    attendanceRequired: readBoolean(value, ["attendanceRequired"], true),
    participantCount: readNumber(value, ["participantCount"], 0) || null,
    attendanceCount: readNumber(value, ["attendanceCount"], 0) || null,
    createdAt: readNullableString(value, ["createdAt"]) ?? null,
    updatedAt: readNullableString(value, ["updatedAt"]) ?? null,
  };
}

export function mapLiveClassDetail(payload: unknown): LiveClassDetailResponse {
  const value = asRecord(payload);
  const embeddedRecording = readRecord(value, ["recording"]);

  return {
    ...mapLiveClassBase(payload),
    instituteId: readNumber(value, ["instituteId"]),
    createdByAdminId: readNumber(value, ["createdByAdminId"]),
    createdByAdminName: readString(value, ["createdByAdminName"], "Institute admin"),
    jitsiDomain: resolveLiveClassJitsiDomain(readString(value, ["jitsiDomain"], LIVE_CLASS_JITSI_DOMAIN)),
    roomName: readString(value, ["roomName"], ""),
    recording: embeddedRecording ? mapRecording(embeddedRecording) : null,
  };
}

export function mapMeetingPayload(payload: unknown): JitsiJoinPayload {
  const value = asRecord(unwrapEntity(payload));
  const configOverrides = readRecord(value, ["configOverrides"]);
  const canStart = readBoolean(value, ["canStart"], false);
  const role = readString(value, ["role"], "");
  const normalizedRole = role.trim().toUpperCase();
  const recordingEnabled = readBoolean(value, ["recordingEnabled"], false);

  return {
    sessionId: readString(value, ["sessionId", "id", "liveClassId"]),
    domain: resolveLiveClassJitsiDomain(readString(value, ["domain"], LIVE_CLASS_JITSI_DOMAIN)),
    roomName: readString(value, ["roomName"], ""),
    jwt: readNullableString(value, ["jwt", "token"]) ?? null,
    displayName: readString(value, ["displayName", "name"], "Participant"),
    email: readString(value, ["email"], ""),
    role,
    subject: readString(value, ["subject", "title"], "Live class"),
    canStart,
    canJoin: readBoolean(value, ["canJoin"], false),
    recordingEnabled,
    autoRecordingEnabled: readBoolean(value, ["autoRecordingEnabled", "autoRecordEnabled"], recordingEnabled),
    recordingStatus: parseRecordingStatus(readString(value, ["recordingStatus", "processingStatus"], "NOT_STARTED")),
    serverSideRecordingTriggerSupported: readBoolean(value, ["serverSideRecordingTriggerSupported"], false),
    returnUrl: readNullableString(value, ["returnUrl"]) ?? null,
    isModerator: readBoolean(
      value,
      ["isModerator", "moderator", "host"],
      canStart || normalizedRole === "HOST" || normalizedRole === "MODERATOR",
    ),
    configOverrides: configOverrides ? { ...configOverrides } : null,
  };
}

export function mapRecording(payload: unknown): RecordingResponse {
  const value = asRecord(payload);
  const status = parseRecordingStatus(readString(value, ["processingStatus", "status", "recordingStatus"], "NOT_STARTED"));

  return {
    recordingId: readString(value, ["recordingId", "id"]),
    sessionId: readString(value, ["sessionId", "liveClassId", "classSessionId"]),
    sessionTitle: readString(value, ["sessionTitle", "title", "liveClassTitle"], "Class recording"),
    courseId: readNumber(value, ["courseId"]),
    courseTitle: readString(value, ["courseTitle"], ""),
    batchId: readNumber(value, ["batchId"]),
    batchName: readString(value, ["batchName"], "Batch"),
    originalFileName: readString(value, ["originalFileName", "fileName"], "recording.mp4"),
    mimeType: readString(value, ["mimeType"], "video/mp4"),
    sizeBytes: readNumber(value, ["sizeBytes", "fileSize"]),
    durationSeconds: readNumber(value, ["durationSeconds", "duration"], 0) || null,
    checksum: readNullableString(value, ["checksum"]) ?? null,
    recordingStartedAt: readNullableString(value, ["recordingStartedAt"]) ?? null,
    recordingEndedAt: readNullableString(value, ["recordingEndedAt"]) ?? null,
    status,
    processingStatus: status,
    visibleToStudents: readBoolean(value, ["visibleToStudents"], true),
    createdAt: readNullableString(value, ["createdAt"]) ?? null,
    playbackReady: status === "AVAILABLE",
  };
}

export function mapPlaybackUrl(payload: unknown, recordingId: string): PlaybackUrlResponse {
  const value = asRecord(unwrapEntity(payload));
  const playbackUrl = readString(value, ["url", "playbackUrl", "accessUrl", "signedUrl"]);

  return {
    recordingId: readString(value, ["recordingId", "id"], recordingId),
    playbackUrl,
    expiresInSeconds: readOptionalNumber(value, ["expiresInSeconds"]) ?? null,
    expiresAt: readNullableString(value, ["expiresAt"]) ?? null,
    canDownload: readBoolean(value, ["canDownload"], false),
  };
}

export function mapParticipantEvent(payload: unknown): LiveClassParticipantEvent {
  const value = asRecord(payload);

  return {
    id: readNullableString(value, ["id"]) ?? undefined,
    participantId: readNullableString(value, ["participantId", "id"]) ?? undefined,
    displayName: readNullableString(value, ["displayName"]) ?? undefined,
    email: readNullableString(value, ["email"]) ?? undefined,
    role: (readNullableString(value, ["role"]) as LiveClassRole | string | undefined) ?? undefined,
  };
}

export const liveClassesApiMappers = {
  mapLiveClassBase,
  mapLiveClassDetail,
  mapMeetingPayload,
  mapParticipantEvent,
  mapPlaybackUrl,
  mapRecording,
};
