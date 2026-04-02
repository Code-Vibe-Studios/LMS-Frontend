import { format } from "date-fns";

export function formatDateTime(value?: string | null) {
  if (!value) {
    return "Not available";
  }

  return format(new Date(value), "dd MMM yyyy, hh:mm a");
}

export function formatDate(value?: string | null) {
  if (!value) {
    return "Not available";
  }

  return format(new Date(value), "dd MMM yyyy");
}

export function getInitials(firstName?: string, lastName?: string) {
  return `${firstName?.[0] ?? ""}${lastName?.[0] ?? ""}`.toUpperCase() || "NA";
}
