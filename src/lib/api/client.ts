import axios from "axios";

import { AUTH_UNAUTHORIZED_EVENT } from "@/lib/constants/auth";
import { env } from "@/lib/env";
import { normalizeApiError } from "@/lib/api/error";
import { getStoredAuthSession } from "@/lib/auth/storage";

export const apiClient = axios.create({
  baseURL: env.apiBaseUrl,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
  },
});

apiClient.interceptors.request.use((config) => {
  const session = getStoredAuthSession();

  if (session?.accessToken) {
    config.headers = config.headers ?? {};
    config.headers.Authorization = `${session.tokenType ?? "Bearer"} ${session.accessToken}`;
  }

  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const normalized = normalizeApiError(error);
    const session = getStoredAuthSession();

    if (typeof window !== "undefined" && normalized.status === 401 && session?.accessToken) {
      window.dispatchEvent(
        new CustomEvent(AUTH_UNAUTHORIZED_EVENT, {
          detail: {
            message: normalized.message,
          },
        }),
      );
    }

    return Promise.reject(normalized);
  },
);
