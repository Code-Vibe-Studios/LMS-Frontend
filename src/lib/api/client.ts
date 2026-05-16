"use client";

import axios, { AxiosHeaders, type AxiosError, type AxiosRequestConfig } from "axios";

import { API_BASE_URL } from "@/config/env";
import { APP_ROUTES } from "@/lib/constants/routes";
import { useAuthStore } from "@/store/auth-store";
import type { ApiErrorPayload } from "@/types/api";

export type ApiRequestConfig = AxiosRequestConfig & {
  skipAuthRedirect?: boolean;
};

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: false,
});

function formatApiErrorValue(value: unknown): string | undefined {
  if (typeof value === "string" && value.trim()) {
    return value;
  }

  if (Array.isArray(value)) {
    const formatted = value.map(formatApiErrorValue).filter(Boolean).join(", ");
    return formatted || undefined;
  }

  if (value && typeof value === "object") {
    const record = value as Record<string, unknown>;

    for (const key of ["message", "detail", "error", "defaultMessage"]) {
      const formatted = formatApiErrorValue(record[key]);
      if (formatted) {
        return formatted;
      }
    }

    const formattedValues = Object.values(record).map(formatApiErrorValue).filter(Boolean).join(", ");
    return formattedValues || undefined;
  }

  return undefined;
}

apiClient.interceptors.request.use((config) => {
  const { token, tokenType } = useAuthStore.getState();

  if (token) {
    const headers = AxiosHeaders.from(config.headers);
    headers.set("Authorization", `${tokenType ?? "Bearer"} ${token}`);
    config.headers = headers;
  }

  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ApiErrorPayload>) => {
    const status = error.response?.status;
    const config = error.config as ApiRequestConfig | undefined;

    const shouldSkipRedirect = config?.skipAuthRedirect || (typeof window !== "undefined" && window.location.pathname === APP_ROUTES.login);

    if (status === 401 && !shouldSkipRedirect) {
      useAuthStore.getState().clearSession();

      if (typeof window !== "undefined") {
        window.location.assign(`${APP_ROUTES.login}?reason=expired`);
      }
    }

    return Promise.reject(error);
  },
);

export function getApiErrorMessage(error: unknown, fallback = "Something went wrong. Please try again.") {
  if (axios.isAxiosError<ApiErrorPayload>(error)) {
    const firstFieldError = error.response?.data?.errors
      ? formatApiErrorValue(Object.values(error.response.data.errors)[0])
      : undefined;

    if (firstFieldError) {
      return firstFieldError;
    }

    const responseBodyMessage = formatApiErrorValue(error.response?.data);

    return responseBodyMessage ?? error.message ?? fallback;
  }

  if (error instanceof Error) {
    return error.message;
  }

  return fallback;
}

export function getApiFieldErrors(error: unknown): Record<string, string> {
  if (!axios.isAxiosError<ApiErrorPayload>(error)) {
    return {};
  }

  const responseErrors = error.response?.data?.errors;

  if (!responseErrors || typeof responseErrors !== "object" || Array.isArray(responseErrors)) {
    return {};
  }

  const normalizedErrors: Record<string, string> = {};

  for (const [field, value] of Object.entries(responseErrors)) {
    const formatted = formatApiErrorValue(value);

    if (formatted) {
      normalizedErrors[field] = formatted;
    }
  }

  return normalizedErrors;
}
