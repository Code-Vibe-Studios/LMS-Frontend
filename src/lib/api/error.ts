import axios from "axios";

import type { ApiErrorResponse } from "@/types/api";

export class ApiClientError extends Error {
  status: number;
  fieldErrors: Record<string, string>;
  payload?: ApiErrorResponse;

  constructor(
    message: string,
    options?: {
      status?: number;
      fieldErrors?: Record<string, string>;
      payload?: ApiErrorResponse;
    },
  ) {
    super(message);
    this.name = "ApiClientError";
    this.status = options?.status ?? 500;
    this.fieldErrors = options?.fieldErrors ?? {};
    this.payload = options?.payload;
  }
}

export function normalizeApiError(error: unknown) {
  if (error instanceof ApiClientError) {
    return error;
  }

  if (axios.isAxiosError<ApiErrorResponse>(error)) {
    const payload = error.response?.data;

    return new ApiClientError(
      payload?.message ?? error.message ?? "Something went wrong while contacting the server.",
      {
        status: error.response?.status ?? 500,
        fieldErrors: payload?.errors ?? {},
        payload,
      },
    );
  }

  if (error instanceof Error) {
    return new ApiClientError(error.message);
  }

  return new ApiClientError("An unexpected error occurred.");
}
