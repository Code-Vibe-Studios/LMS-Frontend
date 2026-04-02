import type { FieldPath, FieldValues, UseFormSetError } from "react-hook-form";

import { ApiClientError } from "@/lib/api/error";

export function applyApiFieldErrors<TFieldValues extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<TFieldValues>,
) {
  if (!(error instanceof ApiClientError)) {
    return false;
  }

  const entries = Object.entries(error.fieldErrors);

  if (!entries.length) {
    return false;
  }

  entries.forEach(([field, message]) => {
    setError(field as FieldPath<TFieldValues>, {
      type: "server",
      message,
    });
  });

  return true;
}
