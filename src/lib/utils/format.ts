import { format, formatDistanceToNowStrict } from "date-fns";

export function formatDate(value?: string | Date | null, pattern = "dd MMM yyyy") {
  if (!value) {
    return "—";
  }

  return format(new Date(value), pattern);
}

export function formatDateTime(value?: string | Date | null) {
  if (!value) {
    return "—";
  }

  return format(new Date(value), "dd MMM yyyy, hh:mm a");
}

export function formatRelativeTime(value?: string | Date | null) {
  if (!value) {
    return "—";
  }

  return formatDistanceToNowStrict(new Date(value), { addSuffix: true });
}

export function formatCount(value?: number | null, noun = "item") {
  const count = value ?? 0;
  return `${count} ${noun}${count === 1 ? "" : "s"}`;
}
