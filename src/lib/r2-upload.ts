"use client";

import axios, { AxiosHeaders } from "axios";

import { storageClient } from "@/lib/api/client";
import { isSignedStorageUrl, sanitizeSignedUrl } from "@/lib/storage/signed-url";

type UploadErrorCode =
  | "INVALID_URL"
  | "VALIDATION"
  | "ABORTED"
  | "TIMEOUT"
  | "CORS"
  | "NETWORK"
  | "HTTP"
  | "UNKNOWN";

export class R2UploadError extends Error {
  code: UploadErrorCode;
  status?: number;
  cause?: unknown;

  constructor(message: string, code: UploadErrorCode, options?: { status?: number; cause?: unknown }) {
    super(message);
    this.name = "R2UploadError";
    this.code = code;
    this.status = options?.status;
    this.cause = options?.cause;
  }
}

export type UploadProgressPayload = {
  loadedBytes: number;
  totalBytes: number;
  progressPercent: number;
};

export type UploadFileValidationOptions = {
  maxFileSizeBytes?: number;
  allowedMimeTypes?: string[];
};

export type UploadFileToSignedUrlInput = UploadFileValidationOptions & {
  signedUrl: string;
  file: File | Blob;
  contentType?: string | null;
  uploadHeaders?: Record<string, string>;
  timeoutMs?: number;
  retries?: number;
  retryDelayMs?: number;
  signal?: AbortSignal;
  onProgress?: (payload: UploadProgressPayload) => void;
};

export type UploadFileToSignedUrlResult = {
  etag?: string | null;
  rawEtag?: string | null;
  status: number;
};

const SAFE_HEADER_PREFIXES = ["content-type", "content-md5", "x-amz-", "x-amz-checksum", "x-amz-meta-"];
const DEFAULT_TIMEOUT_MS = 90_000;

function isAllowedUploadHeader(headerName: string) {
  const normalized = headerName.trim().toLowerCase();

  if (normalized === "authorization" || normalized === "cookie") {
    return false;
  }

  return SAFE_HEADER_PREFIXES.some((prefix) => normalized === prefix || normalized.startsWith(prefix));
}

function normalizeUploadHeaders(rawHeaders?: Record<string, string>, contentType?: string | null) {
  const headers = AxiosHeaders.from({});

  if (rawHeaders) {
    for (const [key, value] of Object.entries(rawHeaders)) {
      if (!isAllowedUploadHeader(key)) {
        continue;
      }

      headers.set(key, value);
    }
  }

  if (contentType) {
    headers.set("Content-Type", contentType);
  }

  return headers;
}

function matchesMimePattern(value: string, pattern: string) {
  if (!pattern.includes("*")) {
    return value === pattern;
  }

  const escaped = pattern
    .replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
    .replace(/\\\*/g, ".*");

  const regex = new RegExp(`^${escaped}$`, "i");
  return regex.test(value);
}

export function validateUploadFile(file: File | Blob, options: UploadFileValidationOptions = {}) {
  if (typeof options.maxFileSizeBytes === "number" && options.maxFileSizeBytes > 0 && file.size > options.maxFileSizeBytes) {
    throw new R2UploadError("Selected file is larger than the allowed upload limit.", "VALIDATION");
  }

  if (options.allowedMimeTypes?.length && "type" in file) {
    const normalizedType = file.type.trim().toLowerCase();

    if (!normalizedType) {
      throw new R2UploadError("Selected file type is not supported.", "VALIDATION");
    }

    const isAllowed = options.allowedMimeTypes.some((pattern) =>
      matchesMimePattern(normalizedType, pattern.trim().toLowerCase()),
    );

    if (!isAllowed) {
      throw new R2UploadError("Selected file type is not supported for upload.", "VALIDATION");
    }
  }
}

function combineAbortSignals(signalA?: AbortSignal, signalB?: AbortSignal) {
  if (!signalA) {
    return signalB;
  }

  if (!signalB) {
    return signalA;
  }

  const controller = new AbortController();
  const onAbort = () => controller.abort();

  signalA.addEventListener("abort", onAbort, { once: true });
  signalB.addEventListener("abort", onAbort, { once: true });

  if (signalA.aborted || signalB.aborted) {
    controller.abort();
  }

  return controller.signal;
}

function createTimeoutSignal(timeoutMs: number) {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => {
    controller.abort(new DOMException("Upload timeout", "TimeoutError"));
  }, timeoutMs);

  return {
    signal: controller.signal,
    dispose: () => window.clearTimeout(timeoutId),
  };
}

function shouldRetryUpload(error: unknown) {
  if (!axios.isAxiosError(error)) {
    return false;
  }

  if (error.code === "ERR_CANCELED") {
    return false;
  }

  const status = error.response?.status;

  if (typeof status === "number") {
    return status >= 500 || status === 429;
  }

  return true;
}

function normalizeUploadError(error: unknown): R2UploadError {
  if (error instanceof R2UploadError) {
    return error;
  }

  if (axios.isAxiosError(error)) {
    const status = error.response?.status;

    if (error.code === "ERR_CANCELED") {
      if (error.message.toLowerCase().includes("timeout")) {
        return new R2UploadError("Upload timed out. Please try again.", "TIMEOUT", {
          status,
          cause: error,
        });
      }

      return new R2UploadError("Upload was cancelled.", "ABORTED", {
        status,
        cause: error,
      });
    }

    if (!error.response) {
      const isCorsLikeError =
        /cors/i.test(error.message) ||
        /access-control-allow-origin/i.test(error.message) ||
        /network error/i.test(error.message);

      return new R2UploadError(
        isCorsLikeError
          ? "Upload blocked by storage CORS policy. Please check R2 CORS AllowedOrigins and AllowedHeaders."
          : "Upload failed due to network issues. Please retry.",
        isCorsLikeError ? "CORS" : "NETWORK",
        { cause: error },
      );
    }

    return new R2UploadError(`Upload failed with status ${status ?? "unknown"}.`, "HTTP", {
      status,
      cause: error,
    });
  }

  if (error instanceof Error) {
    return new R2UploadError(error.message, "UNKNOWN", { cause: error });
  }

  return new R2UploadError("Upload failed unexpectedly.", "UNKNOWN", { cause: error });
}

function wait(ms: number) {
  return new Promise<void>((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

export async function uploadFileToSignedUrl(input: UploadFileToSignedUrlInput): Promise<UploadFileToSignedUrlResult> {
  validateUploadFile(input.file, {
    allowedMimeTypes: input.allowedMimeTypes,
    maxFileSizeBytes: input.maxFileSizeBytes,
  });

  const signedUrl = sanitizeSignedUrl(input.signedUrl);

  if (!isSignedStorageUrl(signedUrl)) {
    throw new R2UploadError("Upload URL is not a valid signed storage URL.", "INVALID_URL");
  }

  const requestedContentType = input.contentType?.trim() || ("type" in input.file ? input.file.type : "");
  const signedHeaderContentType =
    input.uploadHeaders?.["Content-Type"] ??
    input.uploadHeaders?.["content-type"] ??
    null;

  if (
    signedHeaderContentType &&
    requestedContentType &&
    signedHeaderContentType.toLowerCase() !== requestedContentType.toLowerCase()
  ) {
    throw new R2UploadError(
      `Signed upload expects Content-Type ${signedHeaderContentType}, but ${requestedContentType} was provided.`,
      "VALIDATION",
    );
  }

  const headers = normalizeUploadHeaders(
    input.uploadHeaders,
    (signedHeaderContentType ?? requestedContentType) || null,
  );
  const timeoutMs = Math.max(1_000, input.timeoutMs ?? DEFAULT_TIMEOUT_MS);
  const retries = Math.max(0, input.retries ?? 2);
  const retryDelayMs = Math.max(250, input.retryDelayMs ?? 800);

  let attempt = 0;
  let lastError: unknown;

  while (attempt <= retries) {
    const timeoutController = createTimeoutSignal(timeoutMs);
    const signal = combineAbortSignals(input.signal, timeoutController.signal);

    try {
      const response = await storageClient.put(signedUrl, input.file, {
        headers,
        signal,
        withCredentials: false,
        maxBodyLength: Number.POSITIVE_INFINITY,
        maxContentLength: Number.POSITIVE_INFINITY,
        onUploadProgress: (event) => {
          if (!input.onProgress || !event.total) {
            return;
          }

          input.onProgress({
            loadedBytes: event.loaded,
            totalBytes: event.total,
            progressPercent: Math.max(0, Math.min(100, (event.loaded / event.total) * 100)),
          });
        },
        transformRequest: (requestBody) => requestBody,
      });
      timeoutController.dispose();

      const etagHeader = response.headers.etag ?? response.headers.ETag;
      const rawEtag = typeof etagHeader === "string" ? etagHeader : null;
      const etag = rawEtag ? rawEtag.replace(/^W\//, "").replaceAll('"', "") : null;

      return {
        etag,
        rawEtag,
        status: response.status,
      };
    } catch (error) {
      timeoutController.dispose();
      lastError = error;

      if (attempt >= retries || !shouldRetryUpload(error)) {
        break;
      }

      await wait(retryDelayMs * Math.pow(2, attempt));
      attempt += 1;
      continue;
    }
  }

  throw normalizeUploadError(lastError);
}
