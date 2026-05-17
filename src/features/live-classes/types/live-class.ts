import type { WithEmailNotificationStatus } from "@/lib/api/email-notifications";

export type LiveClassScope = "institute-admin" | "teacher" | "student";
export type MeetingScope = Extract<LiveClassScope, "teacher" | "student">;

export type LiveClassProvider = "JITSI";
export type LiveClassStatus = "SCHEDULED" | "LIVE" | "COMPLETED" | "CANCELLED" | "FAILED";
export type RecordingStatus = "NOT_STARTED" | "RECORDING" | "PROCESSING" | "AVAILABLE" | "FAILED";
export type LiveClassRole = "INSTITUTE_ADMIN" | "MANAGER" | "TEACHER" | "STUDENT";
export type LiveClassParticipantEventType = "JOIN" | "LEAVE";
export type LiveClassRecordingEventType = "RECORDING_STARTED" | "RECORDING_STOPPED" | "RECORDING_FAILED";

export interface LiveClassBatchSummary {
  id: number;
  name: string;
  courseId?: number | null;
  courseTitle?: string | null;
}

export interface LiveClassTeacherSummary {
  id: number;
  fullName: string;
  email?: string | null;
}

export interface LiveClassSummaryResponse extends WithEmailNotificationStatus {
  sessionId: string;
  courseId: number;
  courseTitle: string;
  title: string;
  description?: string | null;
  batch: LiveClassBatchSummary;
  teacher: LiveClassTeacherSummary;
  provider: LiveClassProvider;
  scheduledStartAt: string;
  scheduledEndAt: string;
  actualStartAt?: string | null;
  actualEndAt?: string | null;
  status: LiveClassStatus;
  recordingStatus: RecordingStatus;
  recordingProcessingStartedAt?: string | null;
  recordingEstimatedAvailableAt?: string | null;
  recordingAvailabilityEtaSeconds?: number | null;
  recordingProgressPercent?: number | null;
  recordingStatusMessage?: string | null;
  recordingFailureReason?: string | null;
  autoRecordEnabled: boolean;
  attendanceRequired: boolean;
  participantCount?: number | null;
  attendanceCount?: number | null;
  createdAt?: string | null;
  updatedAt?: string | null;
}

export interface LiveClassDetailResponse extends LiveClassSummaryResponse {
  instituteId: number;
  createdByAdminId: number;
  createdByAdminName: string;
  jitsiDomain: string;
  roomName: string;
  recording?: RecordingResponse | null;
}

export interface JitsiJoinPayload {
  sessionId: string;
  domain: string;
  roomName: string;
  jwt?: string | null;
  displayName: string;
  email: string;
  role: string;
  subject: string;
  canStart: boolean;
  canJoin: boolean;
  recordingEnabled: boolean;
  autoRecordingEnabled: boolean;
  recordingStatus: RecordingStatus;
  serverSideRecordingTriggerSupported: boolean;
  returnUrl?: string | null;
  isModerator: boolean;
  configOverrides?: Record<string, unknown> | null;
}

export interface RecordingResponse {
  recordingId: string;
  sessionId: string;
  sessionTitle: string;
  courseId: number;
  courseTitle: string;
  batchId: number;
  batchName: string;
  originalFileName: string;
  mimeType: string;
  sizeBytes: number;
  durationSeconds?: number | null;
  checksum?: string | null;
  recordingStartedAt?: string | null;
  recordingEndedAt?: string | null;
  status: RecordingStatus;
  processingStatus: RecordingStatus;
  visibleToStudents: boolean;
  createdAt?: string | null;
  playbackReady: boolean;
}

export interface PlaybackUrlResponse {
  recordingId: string;
  playbackUrl: string;
  expiresInSeconds?: number | null;
  expiresAt?: string | null;
  canDownload: boolean;
}

export interface CreateLiveClassFormValues {
  title: string;
  description: string;
  batchId: string;
  teacherId: string;
  scheduledStartAt: string;
  scheduledEndAt: string;
  autoRecordEnabled: boolean;
  attendanceRequired: boolean;
}

export interface CreateLiveClassPayload {
  courseId: number;
  title: string;
  description?: string | null;
  batchId: number;
  hostTeacherId: number;
  scheduledStartAt: string;
  scheduledEndAt: string;
  autoRecordEnabled: boolean;
  attendanceRequired: boolean;
}

export interface LiveClassListFilters {
  status?: LiveClassStatus | "ALL";
  batchId?: string;
  courseId?: string;
}

export interface RecordingListFilters {
  batchId?: string;
  courseId?: string;
}

export interface LiveClassParticipantEvent {
  id?: string;
  participantId?: string;
  displayName?: string;
  email?: string;
  role?: LiveClassRole | string;
}

export interface TeacherParticipantEventPayload {
  userId?: number;
  role?: LiveClassRole;
  eventType: LiveClassParticipantEventType;
  eventAt?: string;
}

export interface TeacherRecordingEventPayload {
  eventType: LiveClassRecordingEventType;
  roomName: string;
  sessionId?: string | null;
}
