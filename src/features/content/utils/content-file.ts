import type { ContentType } from "@/features/content/types/content";

export const CONTENT_UPLOAD_ACCEPT = "video/*,image/*,.pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.txt,.zip";

export const MAX_VIDEO_SIZE_BYTES = 500 * 1024 * 1024;
export const MAX_IMAGE_SIZE_BYTES = 10 * 1024 * 1024;
export const MAX_DOCUMENT_SIZE_BYTES = 20 * 1024 * 1024;

const VIDEO_EXTENSIONS = new Set([
  ".3gp",
  ".avi",
  ".m4v",
  ".mkv",
  ".mov",
  ".mp4",
  ".mpeg",
  ".mpg",
  ".ogv",
  ".webm",
  ".wmv",
]);

const IMAGE_EXTENSIONS = new Set([
  ".avif",
  ".bmp",
  ".gif",
  ".heic",
  ".heif",
  ".jpeg",
  ".jpg",
  ".png",
  ".svg",
  ".tif",
  ".tiff",
  ".webp",
]);

const DOCUMENT_EXTENSIONS = new Set([
  ".doc",
  ".docx",
  ".pdf",
  ".ppt",
  ".pptx",
  ".txt",
  ".xls",
  ".xlsx",
  ".zip",
]);

const DOCUMENT_MIME_TYPES = new Set([
  "application/msword",
  "application/pdf",
  "application/vnd.ms-excel",
  "application/vnd.ms-powerpoint",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/x-zip",
  "application/x-zip-compressed",
  "application/zip",
  "text/plain",
]);

function normalizeMimeType(mimeType?: string | null) {
  return mimeType?.trim().toLowerCase() ?? "";
}

function getFileExtension(fileName?: string | null) {
  if (!fileName) {
    return "";
  }

  const normalized = fileName.trim().toLowerCase();
  const lastDot = normalized.lastIndexOf(".");

  if (lastDot < 0) {
    return "";
  }

  return normalized.slice(lastDot);
}

function matchesMimePrefix(mimeType: string, prefix: string) {
  return mimeType.startsWith(prefix);
}

export function isVideoAsset({
  mimeType,
  fileName,
}: {
  mimeType?: string | null;
  fileName?: string | null;
}) {
  const normalizedMimeType = normalizeMimeType(mimeType);
  const extension = getFileExtension(fileName);

  return matchesMimePrefix(normalizedMimeType, "video/") || VIDEO_EXTENSIONS.has(extension);
}

export function isImageAsset({
  mimeType,
  fileName,
}: {
  mimeType?: string | null;
  fileName?: string | null;
}) {
  const normalizedMimeType = normalizeMimeType(mimeType);
  const extension = getFileExtension(fileName);

  return matchesMimePrefix(normalizedMimeType, "image/") || IMAGE_EXTENSIONS.has(extension);
}

export function isDocumentAsset({
  mimeType,
  fileName,
}: {
  mimeType?: string | null;
  fileName?: string | null;
}) {
  const normalizedMimeType = normalizeMimeType(mimeType);
  const extension = getFileExtension(fileName);

  return (
    DOCUMENT_MIME_TYPES.has(normalizedMimeType) ||
    matchesMimePrefix(normalizedMimeType, "text/") ||
    DOCUMENT_EXTENSIONS.has(extension)
  );
}

export function inferContentTypeFromAsset({
  backendType,
  mimeType,
  fileName,
}: {
  backendType?: string | null;
  mimeType?: string | null;
  fileName?: string | null;
}): ContentType {
  if (isVideoAsset({ mimeType, fileName })) {
    return "VIDEO";
  }

  if (isImageAsset({ mimeType, fileName })) {
    return "IMAGE";
  }

  const normalizedBackendType = backendType?.trim().toUpperCase();

  if (normalizedBackendType === "VIDEO") {
    return "VIDEO";
  }

  if (normalizedBackendType === "IMAGE") {
    return "IMAGE";
  }

  if (normalizedBackendType === "DOCUMENT" || normalizedBackendType === "PDF" || normalizedBackendType === "LINK") {
    return "DOCUMENT";
  }

  if (isDocumentAsset({ mimeType, fileName })) {
    return "DOCUMENT";
  }

  return "DOCUMENT";
}

export function isSupportedUploadFile(file: { name?: string | null; type?: string | null }) {
  return (
    isVideoAsset({ mimeType: file.type, fileName: file.name }) ||
    isImageAsset({ mimeType: file.type, fileName: file.name }) ||
    isDocumentAsset({ mimeType: file.type, fileName: file.name })
  );
}

export function getContentTypeLabel(type: ContentType) {
  switch (type) {
    case "VIDEO":
      return "Video";
    case "IMAGE":
      return "Image";
    default:
      return "Document";
  }
}

export function getContentTypeEmoji(type: ContentType) {
  switch (type) {
    case "VIDEO":
      return "🎥";
    case "IMAGE":
      return "🖼️";
    default:
      return "📄";
  }
}

export function getContentTypeMaxSizeBytes(type: ContentType) {
  switch (type) {
    case "VIDEO":
      return MAX_VIDEO_SIZE_BYTES;
    case "IMAGE":
      return MAX_IMAGE_SIZE_BYTES;
    default:
      return MAX_DOCUMENT_SIZE_BYTES;
  }
}

export function getContentTypeMaxSizeLabel(type: ContentType) {
  switch (type) {
    case "VIDEO":
      return "500MB";
    case "IMAGE":
      return "10MB";
    default:
      return "20MB";
  }
}

export function getContentTypeValidationMessage(type: ContentType) {
  switch (type) {
    case "VIDEO":
      return "Upload a supported video file up to 500MB.";
    case "IMAGE":
      return "Upload a supported image file up to 10MB.";
    default:
      return "Upload a supported document file up to 20MB.";
  }
}

export function getUnsupportedUploadFileMessage() {
  return "Unsupported file type. Upload a video, image, or supported document.";
}

export function mapContentTypeToApiCandidates(type: ContentType) {
  switch (type) {
    case "VIDEO":
      return ["VIDEO"];
    case "IMAGE":
      return ["IMAGE", "DOCUMENT", "PDF"];
    default:
      return ["DOCUMENT", "PDF"];
  }
}

export function mapContentTypeFilterToApiValue(type?: ContentType | "ALL") {
  if (!type || type === "ALL") {
    return undefined;
  }

  if (type === "VIDEO") {
    return "VIDEO";
  }

  if (type === "DOCUMENT") {
    return "PDF";
  }

  return undefined;
}
