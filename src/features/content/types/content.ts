import type { CourseStatus } from "@/types/entities";
import type { WithEmailNotificationStatus } from "@/lib/api/email-notifications";

export type ContentType = "VIDEO" | "IMAGE" | "DOCUMENT";
export type TeacherContentStatus = "DRAFT" | "PUBLISHED" | "ARCHIVED";
export type StudentContentFilter = "ALL" | ContentType;
export type UploadPublishMode = "DRAFT" | "PUBLISHED";

export interface ContentCourseSummary {
  id: number;
  title: string;
  category: string;
  status?: CourseStatus | null;
}

export interface ContentBatchSummary {
  id: number;
  name: string;
  status?: string | null;
  startDate?: string;
  endDate?: string;
  course: ContentCourseSummary;
}

export interface ContentStorageDebug {
  objectKey?: string | null;
  bucketName?: string | null;
  etag?: string | null;
  provider?: string | null;
  publicUrl?: string | null;
  signedUrl?: string | null;
  uploadUrl?: string | null;
  uploadHeaders?: Record<string, string>;
}

export interface ContentBase extends WithEmailNotificationStatus {
  id: number;
  title: string;
  description: string;
  type: ContentType;
  mimeType: string;
  fileName: string;
  fileSizeBytes: number;
  durationSeconds?: number | null;
  orderIndex: number;
  status: TeacherContentStatus;
  uploadState?: string | null;
  previewUrl?: string | null;
  thumbnailUrl?: string | null;
  createdAt?: string;
  updatedAt?: string;
  publishedAt?: string | null;
  course: ContentCourseSummary;
  batch: ContentBatchSummary;
  storage?: ContentStorageDebug;
}

export interface TeacherContentItem extends ContentBase {}

export interface StudentContentItem extends ContentBase {
  progressPercent?: number | null;
  completed?: boolean;
  lastAccessedAt?: string | null;
}

export interface TeacherContentFilters {
  page: number;
  pageSize: number;
  search?: string;
  status?: TeacherContentStatus | "ALL";
  courseId?: string;
  batchId?: string;
  contentType?: ContentType | "ALL";
}

export interface StudentContentFilters {
  batchId: number;
  page?: number;
  pageSize?: number;
  contentType?: StudentContentFilter;
}

export interface TeacherContentUploadInitPayload {
  courseId: number;
  batchId: number;
  title: string;
  description: string;
  contentType: ContentType;
  fileName: string;
  fileSizeBytes: number;
  fileMimeType: string;
  orderIndex: number;
  status: UploadPublishMode;
}

export interface TeacherContentUploadInitResponse {
  contentId?: number;
  uploadId?: string;
  objectKey?: string | null;
  uploadUrl: string;
  uploadHeaders: Record<string, string>;
  signedContentType?: string | null;
  expiresAt?: string | null;
}

export interface TeacherContentCompleteUploadPayload {
  contentId: number;
  durationSeconds?: number | null;
  thumbnailUrl?: string | null;
}

export interface TeacherContentUpdatePayload {
  title: string;
  description: string;
  orderIndex: number;
  status: TeacherContentStatus;
}

export interface TeacherContentReorderPayload {
  batchId: number;
  items: Array<{
    contentId: number;
    orderIndex: number;
  }>;
}

export interface StudentContentAccessUrl {
  url: string;
  expiresAt?: string | null;
  expiresInSeconds?: number | null;
}

export interface StudentProgressPayload {
  progressPercent: number;
  positionSeconds?: number | null;
  completed?: boolean;
}

export interface StudentProgressSnapshot {
  progressPercent: number;
  completed: boolean;
  positionSeconds?: number | null;
}

export interface TeacherContentUploadFormValues {
  courseId: string;
  batchId: string;
  title: string;
  description: string;
  contentType: ContentType;
  file: File;
  files?: File[];
  orderIndex: number;
  status: UploadPublishMode;
}

export interface TeacherContentEditFormValues {
  title: string;
  description: string;
  orderIndex: number;
  status: TeacherContentStatus;
}

export interface UploadQueueItemState {
  id: string;
  fileName: string;
  fileSizeBytes: number;
  mimeType: string;
  status: "queued" | "uploading" | "success" | "error" | "cancelled";
  progress: number;
  errorMessage?: string;
  contentId?: number;
  uploadId?: string;
}

export interface UploadProgressState {
  phase: "idle" | "initiating" | "uploading" | "finalizing" | "success" | "error" | "cancelled";
  progress: number;
  message: string;
  contentId?: number;
  uploadId?: string;
  errorMessage?: string;
  totalFiles?: number;
  completedFiles?: number;
  failedFiles?: number;
}

export interface TeacherAssignmentSnapshot {
  batches: ContentBatchSummary[];
  courses: ContentCourseSummary[];
}

export interface StudentCourseCard {
  course: ContentCourseSummary;
  batches: ContentBatchSummary[];
}
