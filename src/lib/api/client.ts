"use client";

import axios, { AxiosHeaders, type AxiosError, type AxiosRequestConfig } from "axios";

import { APP_ROUTES } from "@/lib/constants/routes";
import { useAuthStore } from "@/store/auth-store";
import type { ApiErrorPayload } from "@/types/api";

type ExtendedAxiosRequestConfig = AxiosRequestConfig & {
  skipAuthRedirect?: boolean;
};

const configuredBaseURL = process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, "");
const baseURL =
  configuredBaseURL ||
  (process.env.NODE_ENV === "development" ? "http://localhost:8080" : undefined);

export const apiClient = axios.create({
  baseURL,
  withCredentials: false,
});

apiClient.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;

  if (token) {
    const headers = AxiosHeaders.from(config.headers);
    headers.set("Authorization", `Bearer ${token}`);
    config.headers = headers;
  }

  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ApiErrorPayload>) => {
    const status = error.response?.status;
    const config = error.config as ExtendedAxiosRequestConfig | undefined;

    const shouldSkipRedirect = config?.skipAuthRedirect || (typeof window !== "undefined" && window.location.pathname === APP_ROUTES.login);

    if ((status === 401 || status === 403) && !shouldSkipRedirect) {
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
      ? Object.values(error.response.data.errors)[0]
      : undefined;

    if (firstFieldError) {
      return firstFieldError;
    }

    return error.response?.data?.message ?? error.message ?? fallback;
  }

  if (error instanceof Error) {
    return error.message;
  }

  return fallback;
}
