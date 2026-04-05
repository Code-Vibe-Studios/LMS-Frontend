import { formatDate, formatDateTime } from "@/lib/utils/format";
import type { ContentType, TeacherContentStatus } from "@/features/content/types/content";
import { getContentTypeLabel as getSharedContentTypeLabel } from "@/features/content/utils/content-file";

const byteFormatter = new Intl.NumberFormat("en-US", {
  maximumFractionDigits: 1,
});

export function formatFileSize(bytes?: number | null) {
  if (!bytes || bytes <= 0) {
    return "—";
  }

  const units = ["B", "KB", "MB", "GB"];
  const exponent = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const value = bytes / 1024 ** exponent;

  return `${byteFormatter.format(value)} ${units[exponent]}`;
}

export function formatDuration(seconds?: number | null) {
  if (!seconds || seconds <= 0) {
    return "—";
  }

  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainingSeconds = seconds % 60;

  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }

  if (minutes > 0) {
    return `${minutes}m ${remainingSeconds}s`;
  }

  return `${remainingSeconds}s`;
}

export function getContentTypeLabel(type: ContentType) {
  return getSharedContentTypeLabel(type);
}

export function getContentStatusLabel(status: TeacherContentStatus) {
  switch (status) {
    case "PUBLISHED":
      return "Published";
    case "ARCHIVED":
      return "Archived";
    default:
      return "Draft";
  }
}

export function getContentStatusTone(status: TeacherContentStatus) {
  switch (status) {
    case "PUBLISHED":
      return "success" as const;
    case "ARCHIVED":
      return "neutral" as const;
    default:
      return "warning" as const;
  }
}

export function formatContentCreatedDate(value?: string | null) {
  return formatDate(value);
}

export function formatContentAccessExpiry(value?: string | null) {
  return formatDateTime(value);
}
