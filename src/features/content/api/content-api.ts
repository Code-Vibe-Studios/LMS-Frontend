"use client";

import axios, { AxiosHeaders } from "axios";

import { apiClient, getApiErrorMessage } from "@/lib/api/axios";
import { API_ENDPOINTS } from "@/lib/api/endpoints";
import { withEmailNotificationStatus } from "@/lib/api/email-notifications";
import {
  buildListParams,
  normalizeArrayPayload,
  normalizeEntity,
  normalizePaginatedResponse,
} from "@/lib/api/helpers";
import type { PaginatedResponse } from "@/types/api";
import type {
  ContentBatchSummary,
  ContentCourseSummary,
  ContentStorageDebug,
  ContentType,
  StudentContentAccessUrl,
  StudentContentFilters,
  StudentContentItem,
  StudentProgressPayload,
  StudentProgressSnapshot,
  TeacherContentCompleteUploadPayload,
  TeacherContentFilters,
  TeacherContentItem,
  TeacherContentReorderPayload,
  TeacherContentStatus,
  TeacherContentUpdatePayload,
  TeacherContentUploadInitPayload,
  TeacherContentUploadInitResponse,
} from "@/features/content/types/content";
import {
  inferContentTypeFromAsset,
  mapContentTypeFilterToApiValue,
  mapContentTypeToApiCandidates,
} from "@/features/content/utils/content-file";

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

function normalizeHeaders(payload: unknown) {
  const record = asRecord(payload);
  return Object.fromEntries(
    Object.entries(record)
      .filter((entry): entry is [string, string] => typeof entry[0] === "string" && typeof entry[1] === "string")
      .map(([key, value]) => [key, value]),
  );
}

function nullableToUndefined(value: string | null | undefined) {
  return value ?? undefined;
}

function parseContentStatus(value: string): TeacherContentStatus {
  const normalizedValue = value.toUpperCase();

  if (normalizedValue === "PUBLISHED" || normalizedValue === "ARCHIVED") {
    return normalizedValue;
  }

  return "DRAFT";
}

function mapCourseSummary(payload: unknown): ContentCourseSummary {
  const value = asRecord(payload);

  return {
    id: readNumber(value, ["id", "courseId"]),
    title: readString(value, ["title", "courseTitle"], "Course"),
    category: readString(value, ["category", "courseCategory"], "General"),
    status: (readNullableString(value, ["status", "courseStatus"]) ?? null) as ContentCourseSummary["status"],
  };
}

function mapBatchSummary(payload: unknown, fallbackCourse?: ContentCourseSummary): ContentBatchSummary {
  const value = asRecord(payload);
  const course =
    readRecord(value, ["course", "courseSummary"]) ??
    (fallbackCourse
      ? {
          id: fallbackCourse.id,
          title: fallbackCourse.title,
          category: fallbackCourse.category,
          status: fallbackCourse.status,
        }
      : {
          id: readNumber(value, ["courseId"]),
          title: readString(value, ["courseTitle"], "Course"),
          category: readString(value, ["courseCategory"], "General"),
          status: readNullableString(value, ["courseStatus"]) ?? null,
        });

  return {
    id: readNumber(value, ["id", "batchId"]),
    name: readString(value, ["name", "batchName"], "Batch"),
    status: readNullableString(value, ["status", "batchStatus"]) ?? null,
    startDate: nullableToUndefined(readNullableString(value, ["startDate"])),
    endDate: nullableToUndefined(readNullableString(value, ["endDate"])),
    course: mapCourseSummary(course),
  };
}

function mapStorageDebug(payload: unknown): ContentStorageDebug | undefined {
  const value = asRecord(payload);
  const storage: ContentStorageDebug = {
    objectKey: readNullableString(value, ["objectKey", "storageKey", "key"]) ?? null,
    bucketName: readNullableString(value, ["bucketName", "bucket"]) ?? null,
    etag: readNullableString(value, ["etag", "eTag"]) ?? null,
    provider: readNullableString(value, ["provider", "storageProvider"]) ?? null,
    publicUrl: readNullableString(value, ["publicUrl"]) ?? null,
    signedUrl: readNullableString(value, ["signedUrl", "previewUrl", "accessUrl"]) ?? null,
    uploadUrl: readNullableString(value, ["uploadUrl"]) ?? null,
    uploadHeaders: normalizeHeaders(
      readRecord(value, ["uploadHeaders", "requiredHeaders", "headers"]),
    ),
  };

  if (Object.values(storage).every((entry) => entry == null || (typeof entry === "object" && Object.keys(entry).length === 0))) {
    return undefined;
  }

  return storage;
}

function mapBaseContent(payload: unknown) {
  const value = asRecord(payload);
  const embeddedCourse = readRecord(value, ["course", "courseSummary"]);
  const course = mapCourseSummary(
    embeddedCourse ?? {
      id: readNumber(value, ["courseId"]),
      title: readString(value, ["courseTitle"], "Course"),
      category: readString(value, ["courseCategory"], "General"),
      status: readNullableString(value, ["courseStatus"]) ?? null,
    },
  );
  const embeddedBatch = readRecord(value, ["batch", "batchSummary"]);
  const batch = mapBatchSummary(
    embeddedBatch ?? {
      id: readNumber(value, ["batchId"]),
      name: readString(value, ["batchName"], "Batch"),
      status: readNullableString(value, ["batchStatus"]) ?? null,
      startDate: readNullableString(value, ["batchStartDate"]),
      endDate: readNullableString(value, ["batchEndDate"]),
    },
    course,
  );
  const fileName = readString(value, ["fileName", "originalFileName"], `${readString(value, ["title"], "content").toLowerCase()}.asset`);
  const mimeType = readString(
    value,
    ["mimeType", "fileMimeType", "contentMimeType", "contentTypeMime"],
    "application/octet-stream",
  );
  const uploadCompleted = readBoolean(value, ["uploadCompleted"], true);

  return {
    id: readNumber(value, ["id", "contentId"]),
    title: readString(value, ["title"], "Untitled content"),
    description: readString(value, ["description"], ""),
    type: inferContentTypeFromAsset({
      backendType: readString(value, ["contentType", "type"], "DOCUMENT"),
      mimeType,
      fileName,
    }),
    mimeType,
    fileName,
    fileSizeBytes: readNumber(value, ["fileSizeBytes", "fileSize", "size"]),
    durationSeconds: readNumber(value, ["durationSeconds", "durationInSeconds", "duration"], 0) || null,
    orderIndex: readNumber(value, ["orderIndex", "displayOrder"], 0),
    status: parseContentStatus(readString(value, ["status"], "DRAFT")),
    uploadState:
      readNullableString(value, ["uploadState", "processingStatus"]) ??
      (uploadCompleted ? "UPLOADED" : "PENDING"),
    previewUrl: readNullableString(value, ["previewUrl", "accessUrl", "signedUrl", "externalUrl"]) ?? null,
    thumbnailUrl: readNullableString(value, ["thumbnailUrl"]) ?? null,
    createdAt: nullableToUndefined(readNullableString(value, ["createdAt"])),
    updatedAt: nullableToUndefined(readNullableString(value, ["updatedAt"])),
    publishedAt: readNullableString(value, ["publishedAt"]) ?? null,
    course,
    batch,
    storage: mapStorageDebug(readRecord(value, ["storage", "debug", "storageDebug"]) ?? value),
  };
}

function mapTeacherContent(payload: unknown): TeacherContentItem {
  return mapBaseContent(payload);
}

function mapStudentContent(payload: unknown): StudentContentItem {
  const value = asRecord(payload);

  return {
    ...mapBaseContent(payload),
    progressPercent: readNumber(value, ["progressPercent", "completionPercent", "progress"], 0),
    completed: readBoolean(value, ["completed", "isCompleted"], false),
    lastAccessedAt: readNullableString(value, ["lastAccessedAt"]) ?? null,
  };
}

function mapAccessUrl(payload: unknown): StudentContentAccessUrl {
  const value = asRecord(normalizeEntity(payload));

  return {
    url: readString(value, ["accessUrl", "url", "signedUrl", "downloadUrl"]),
    expiresAt: readNullableString(value, ["expiresAt", "expiryAt"]) ?? null,
    expiresInSeconds: readNumber(value, ["expirySeconds", "expiresInSeconds", "ttlSeconds"], 0) || null,
  };
}

function mapUploadInitResponse(payload: unknown): TeacherContentUploadInitResponse {
  const value = asRecord(normalizeEntity(payload));
  const uploadHeaders = normalizeHeaders(
    readRecord(value, ["uploadHeaders", "requiredHeaders", "headers"]),
  );

  return {
    contentId: readNumber(value, ["contentId", "id"], 0) || undefined,
    uploadId: readNullableString(value, ["uploadId", "uploadToken"]) ?? undefined,
    objectKey: readNullableString(value, ["objectKey", "storageKey", "key"]) ?? null,
    uploadUrl: readString(value, ["presignedUploadUrl", "uploadUrl", "presignedUrl", "url"]),
    uploadHeaders,
    signedContentType:
      uploadHeaders["Content-Type"] ??
      uploadHeaders["content-type"] ??
      readNullableString(value, ["signedContentType", "contentTypeHeader", "mimeType"]) ??
      null,
    expiresAt: readNullableString(value, ["expiresAt", "uploadUrlExpiresAt"]) ?? null,
  };
}

function buildUploadInitRequestCandidates(payload: TeacherContentUploadInitPayload) {
  const publish = payload.status === "PUBLISHED";
  const apiTypeCandidates = mapContentTypeToApiCandidates(payload.contentType);

  return apiTypeCandidates.flatMap((apiContentType) => [
    {
      courseId: payload.courseId,
      batchId: payload.batchId,
      title: payload.title,
      description: payload.description,
      contentType: apiContentType,
      type: apiContentType,
      fileCategory: payload.contentType,
      assetCategory: payload.contentType,
      fileName: payload.fileName,
      originalFileName: payload.fileName,
      fileSize: payload.fileSizeBytes,
      fileSizeBytes: payload.fileSizeBytes,
      size: payload.fileSizeBytes,
      mimeType: payload.fileMimeType,
      fileMimeType: payload.fileMimeType,
      contentMimeType: payload.fileMimeType,
      fileType: payload.fileMimeType,
      orderIndex: payload.orderIndex,
      displayOrder: payload.orderIndex,
      status: payload.status,
      publish,
      publishStatus: payload.status,
    },
    {
      courseId: payload.courseId,
      batchId: payload.batchId,
      title: payload.title,
      description: payload.description,
      contentType: apiContentType,
      type: apiContentType,
      fileCategory: payload.contentType,
      assetCategory: payload.contentType,
      fileName: payload.fileName,
      originalFileName: payload.fileName,
      fileSize: payload.fileSizeBytes,
      mimeType: payload.fileMimeType,
      contentMimeType: payload.fileMimeType,
      fileType: payload.fileMimeType,
      orderIndex: payload.orderIndex,
      status: payload.status,
      publish,
      publishStatus: payload.status,
    },
    {
      courseId: payload.courseId,
      batchId: payload.batchId,
      title: payload.title,
      description: payload.description,
      contentType: apiContentType,
      type: apiContentType,
      fileCategory: payload.contentType,
      assetCategory: payload.contentType,
      fileName: payload.fileName,
      originalFileName: payload.fileName,
      fileSize: payload.fileSizeBytes,
      size: payload.fileSizeBytes,
      contentTypeHeader: payload.fileMimeType,
      mimeType: payload.fileMimeType,
      fileType: payload.fileMimeType,
      orderIndex: payload.orderIndex,
      displayOrder: payload.orderIndex,
      status: payload.status,
      publish,
      publishStatus: payload.status,
    },
  ]);
}

export const teacherContentApi = {
  async listTeacherContent(filters: TeacherContentFilters): Promise<PaginatedResponse<TeacherContentItem>> {
    const response = await apiClient.get(API_ENDPOINTS.content.teacher.root, {
      params: buildListParams({
        page: Math.max(filters.page - 1, 0),
        size: filters.pageSize,
        title: filters.search,
        status: filters.status === "ALL" ? undefined : filters.status,
        courseId: filters.courseId,
        batchId: filters.batchId,
        contentType: mapContentTypeFilterToApiValue(filters.contentType),
      }),
    });
    const normalized = normalizePaginatedResponse<unknown>(response.data);

    return {
      ...normalized,
      items: normalized.items.map(mapTeacherContent),
    };
  },
  async getTeacherContent(contentId: number) {
    const response = await apiClient.get(API_ENDPOINTS.content.teacher.detail(contentId));
    return mapTeacherContent(normalizeEntity(response.data));
  },
  async uploadInit(payload: TeacherContentUploadInitPayload) {
    const candidates = buildUploadInitRequestCandidates(payload);
    let lastError: unknown;

    // Try a few request shapes so the frontend can bridge minor DTO naming differences.
    for (const [index, candidate] of candidates.entries()) {
      try {
        const response = await apiClient.post(API_ENDPOINTS.content.teacher.uploadInit, candidate);
        return mapUploadInitResponse(response.data);
      } catch (error) {
        lastError = error;

        if (process.env.NODE_ENV === "development" && axios.isAxiosError(error)) {
          console.error("[teacherContentApi.uploadInit] candidate rejected", {
            candidateIndex: index,
            candidate,
            message: getApiErrorMessage(error, "Upload init request failed."),
            responseData: error.response?.data,
            status: error.response?.status,
          });
        }

        if (!axios.isAxiosError(error) || error.response?.status !== 400) {
          throw error;
        }
      }
    }

    throw lastError;
  },
  async uploadFile(
    init: TeacherContentUploadInitResponse,
    file: File,
    onProgress?: (progress: number) => void,
  ) {
    const headers = AxiosHeaders.from(init.uploadHeaders);

    if (init.signedContentType && file.type && init.signedContentType.toLowerCase() !== file.type.toLowerCase()) {
      throw new Error(
        `Upload signature expects Content-Type ${init.signedContentType}, but the selected file reports ${file.type}.`,
      );
    }

    if (file.type) {
      headers.set("Content-Type", file.type);
    } else if (init.signedContentType) {
      headers.set("Content-Type", init.signedContentType);
    } else if (!headers.has("Content-Type") && !headers.has("content-type") && file.type) {
      headers.set("Content-Type", file.type);
    }

    const response = await axios.put(init.uploadUrl, file, {
      headers,
      maxBodyLength: Number.POSITIVE_INFINITY,
      maxContentLength: Number.POSITIVE_INFINITY,
      onUploadProgress: (event) => {
        if (!event.total) {
          return;
        }

        onProgress?.((event.loaded / event.total) * 100);
      },
      transformRequest: (requestBody) => requestBody,
      withCredentials: false,
    });
    const etag = response.headers.etag ?? response.headers.ETag;
    const rawEtag = typeof etag === "string" ? etag : null;

    return {
      rawEtag,
      etag:
        typeof rawEtag === "string"
          ? rawEtag.replace(/^W\//, "").replaceAll('"', "")
          : null,
    };
  },
  async completeUpload(payload: TeacherContentCompleteUploadPayload) {
    const requestPayload = {
      ...(payload.durationSeconds != null ? { durationSeconds: payload.durationSeconds } : {}),
      ...(payload.thumbnailUrl != null ? { thumbnailUrl: payload.thumbnailUrl } : {}),
    };

    try {
      const response = await apiClient.post(API_ENDPOINTS.content.teacher.completeUpload(payload.contentId), requestPayload);
      return withEmailNotificationStatus(mapTeacherContent(normalizeEntity(response.data)), response.data);
    } catch (error) {
      if (process.env.NODE_ENV === "development" && axios.isAxiosError(error)) {
        console.error("[teacherContentApi.completeUpload] request failed", {
          contentId: payload.contentId,
          requestPayload,
          message: getApiErrorMessage(error, "Complete upload request failed."),
          responseData: error.response?.data,
          status: error.response?.status,
        });
      }

      throw error;
    }
  },
  async updateTeacherContent(contentId: number, payload: TeacherContentUpdatePayload) {
    const response = await apiClient.put(API_ENDPOINTS.content.teacher.detail(contentId), payload);
    return withEmailNotificationStatus(mapTeacherContent(normalizeEntity(response.data)), response.data);
  },
  async publishTeacherContent(contentId: number) {
    const response = await apiClient.patch(API_ENDPOINTS.content.teacher.publish(contentId));
    return withEmailNotificationStatus(mapTeacherContent(normalizeEntity(response.data)), response.data);
  },
  async unpublishTeacherContent(contentId: number) {
    const response = await apiClient.patch(API_ENDPOINTS.content.teacher.unpublish(contentId));
    return withEmailNotificationStatus(mapTeacherContent(normalizeEntity(response.data)), response.data);
  },
  async archiveTeacherContent(contentId: number) {
    const response = await apiClient.patch(API_ENDPOINTS.content.teacher.archive(contentId));
    return withEmailNotificationStatus(mapTeacherContent(normalizeEntity(response.data)), response.data);
  },
  async deleteTeacherContent(contentId: number) {
    await apiClient.delete(API_ENDPOINTS.content.teacher.detail(contentId));
    return contentId;
  },
  async reorderTeacherContent(payload: TeacherContentReorderPayload) {
    const response = await apiClient.patch(API_ENDPOINTS.content.teacher.reorder, {
      batchId: payload.batchId,
      items: payload.items.map((item) => ({
        contentId: item.contentId,
        orderIndex: item.orderIndex,
      })),
    });
    return normalizeArrayPayload<unknown>(response.data).map(mapTeacherContent);
  },
};

export const studentContentApi = {
  async listStudentContent(filters: StudentContentFilters): Promise<PaginatedResponse<StudentContentItem>> {
    const response = await apiClient.get(API_ENDPOINTS.content.student.root, {
      params: buildListParams({
        batchId: String(filters.batchId),
        page: Math.max((filters.page ?? 1) - 1, 0),
        size: filters.pageSize,
      }),
    });
    const normalized = normalizePaginatedResponse<unknown>(response.data);

    return {
      ...normalized,
      items: normalized.items.map(mapStudentContent),
    };
  },
  async getStudentContent(contentId: number) {
    const response = await apiClient.get(API_ENDPOINTS.content.student.detail(contentId));
    return mapStudentContent(normalizeEntity(response.data));
  },
  async getStudentContentAccessUrl(contentId: number) {
    const response = await apiClient.get(API_ENDPOINTS.content.student.accessUrl(contentId));
    return mapAccessUrl(response.data);
  },
  async updateStudentProgress(contentId: number, payload: StudentProgressPayload): Promise<StudentProgressSnapshot> {
    const response = await apiClient.post(API_ENDPOINTS.content.student.progress(contentId), {
      progressPercent: payload.progressPercent,
    });
    const value = asRecord(normalizeEntity(response.data));

    return {
      progressPercent: readNumber(value, ["progressPercent", "completionPercent", "progress"], payload.progressPercent),
      completed: readBoolean(value, ["completed", "isCompleted"], payload.completed ?? payload.progressPercent >= 100),
      positionSeconds: readNumber(value, ["positionSeconds", "lastPositionSeconds"], payload.positionSeconds ?? 0) || null,
    };
  },
};
