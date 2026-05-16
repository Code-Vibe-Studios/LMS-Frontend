import { formatDateTime, formatRelativeTime } from "@/lib/utils/format";
import type { LiveClassStatus, RecordingStatus } from "@/features/live-classes/types/live-class";

export function getLiveClassStatusLabel(status: LiveClassStatus) {
  switch (status) {
    case "SCHEDULED":
      return "Scheduled";
    case "LIVE":
      return "Live";
    case "COMPLETED":
      return "Completed";
    case "CANCELLED":
      return "Cancelled";
    default:
      return "Failed";
  }
}

export function getLiveClassStatusTone(status: LiveClassStatus) {
  switch (status) {
    case "LIVE":
      return "success" as const;
    case "SCHEDULED":
      return "info" as const;
    case "COMPLETED":
      return "neutral" as const;
    case "CANCELLED":
    case "FAILED":
      return "danger" as const;
  }
}

export function getRecordingStatusLabel(status: RecordingStatus) {
  switch (status) {
    case "NOT_STARTED":
      return "Recording not started";
    case "RECORDING":
      return "Recording in progress";
    case "PROCESSING":
      return "Recording is processing";
    case "AVAILABLE":
      return "Recording available";
    default:
      return "Recording failed";
  }
}

export function getRecordingStatusTone(status: RecordingStatus) {
  switch (status) {
    case "AVAILABLE":
      return "success" as const;
    case "RECORDING":
      return "info" as const;
    case "PROCESSING":
      return "warning" as const;
    case "FAILED":
      return "danger" as const;
    default:
      return "neutral" as const;
  }
}

export function formatLiveClassWindow(startAt?: string | null, endAt?: string | null) {
  if (!startAt && !endAt) {
    return "—";
  }

  if (!startAt) {
    return `Until ${formatDateTime(endAt)}`;
  }

  if (!endAt) {
    return formatDateTime(startAt);
  }

  return `${formatDateTime(startAt)} to ${formatDateTime(endAt)}`;
}

export function formatLiveClassTimeHint(startAt?: string | null) {
  return formatRelativeTime(startAt);
}

export function toDateTimeLocalValue(value?: string | null) {
  if (!value) {
    return "";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  const adjusted = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return adjusted.toISOString().slice(0, 16);
}

export function formatDurationSeconds(value?: number | null) {
  if (!value || value <= 0) {
    return "—";
  }

  const totalSeconds = Math.round(value);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }

  if (minutes > 0) {
    return `${minutes}m ${seconds}s`;
  }

  return `${seconds}s`;
}

export function formatCountdownSeconds(value?: number | null) {
  if (value == null || value < 0) {
    return "—";
  }

  const totalSeconds = Math.max(0, Math.floor(value));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (hours > 0) {
    return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  }

  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}
