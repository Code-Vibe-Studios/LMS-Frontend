"use client";

import axios from "axios";

import { storageClient } from "@/lib/api/client";
import {
  extractFileNameFromSignedUrl,
  isSignedStorageUrl,
  sanitizeSignedUrl,
} from "@/lib/storage/signed-url";

type DownloadErrorCode =
  | "INVALID_URL"
  | "ABORTED"
  | "TIMEOUT"
  | "CORS"
  | "NETWORK"
  | "HTTP"
  | "UNKNOWN";

export class R2DownloadError extends Error {
  code: DownloadErrorCode;
  status?: number;
  cause?: unknown;

  constructor(message: string, code: DownloadErrorCode, options?: { status?: number; cause?: unknown }) {
    super(message);
    this.name = "R2DownloadError";
    this.code = code;
    this.status = options?.status;
    this.cause = options?.cause;
  }
}

export type DownloadFileInput = {
  signedUrl: string;
  fileName?: string | null;
  timeoutMs?: number;
  signal?: AbortSignal;
  asBlob?: boolean;
  fallbackToDirectUrl?: boolean;
  openInNewTab?: boolean;
};

export type DownloadFileResult = {
  fileName: string;
  blob?: Blob;
  openedInNewTab?: boolean;
};

export type OpenFileInput = {
  signedUrl: string;
  target?: "_blank" | "_self";
};

export type StreamVideoInput = {
  videoElement: HTMLVideoElement;
  signedUrl: string;
  expiresAt?: string | null;
  refreshBeforeExpiryMs?: number;
  maxRefreshRetries?: number;
  onRefreshSignedUrl?: () => Promise<{ signedUrl: string; expiresAt?: string | null } | null>;
  onStreamError?: (message: string) => void;
};

const DEFAULT_TIMEOUT_MS = 90_000;

function parseContentDispositionFileName(contentDisposition?: string | null) {
  if (!contentDisposition) {
    return null;
  }

  const utfMatch = contentDisposition.match(/filename\*=UTF-8''([^;]+)/i);

  if (utfMatch?.[1]) {
    return decodeURIComponent(utfMatch[1]);
  }

  const simpleMatch = contentDisposition.match(/filename="?([^"]+)"?/i);
  return simpleMatch?.[1] ?? null;
}

function createTimeoutSignal(timeoutMs: number) {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => {
    controller.abort(new DOMException("Download timeout", "TimeoutError"));
  }, timeoutMs);

  return {
    signal: controller.signal,
    dispose: () => window.clearTimeout(timeoutId),
  };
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

function normalizeDownloadError(error: unknown): R2DownloadError {
  if (error instanceof R2DownloadError) {
    return error;
  }

  if (axios.isAxiosError(error)) {
    const status = error.response?.status;

    if (error.code === "ERR_CANCELED") {
      if (error.message.toLowerCase().includes("timeout")) {
        return new R2DownloadError("Download timed out. Please retry.", "TIMEOUT", {
          status,
          cause: error,
        });
      }

      return new R2DownloadError("Download cancelled.", "ABORTED", {
        status,
        cause: error,
      });
    }

    if (!error.response) {
      const isCorsLikeError =
        /cors/i.test(error.message) ||
        /access-control-allow-origin/i.test(error.message) ||
        /network error/i.test(error.message);

      return new R2DownloadError(
        isCorsLikeError
          ? "Download blocked by storage CORS policy. Please refresh access and retry."
          : "Download failed due to network issues.",
        isCorsLikeError ? "CORS" : "NETWORK",
        { cause: error },
      );
    }

    return new R2DownloadError(`Download failed with status ${status ?? "unknown"}.`, "HTTP", {
      status,
      cause: error,
    });
  }

  if (error instanceof Error) {
    return new R2DownloadError(error.message, "UNKNOWN", { cause: error });
  }

  return new R2DownloadError("Download failed unexpectedly.", "UNKNOWN", { cause: error });
}

function triggerBrowserDownload(downloadUrl: string, fileName: string) {
  const anchor = document.createElement("a");
  anchor.href = downloadUrl;
  anchor.download = fileName;
  anchor.rel = "noreferrer";
  anchor.click();
}

export async function openFileInNewTab({ signedUrl, target = "_blank" }: OpenFileInput) {
  const sanitizedUrl = sanitizeSignedUrl(signedUrl);

  if (!isSignedStorageUrl(sanitizedUrl)) {
    throw new R2DownloadError("Invalid signed file URL.", "INVALID_URL");
  }

  const opened = window.open(sanitizedUrl, target, "noopener,noreferrer");

  if (!opened) {
    throw new R2DownloadError("Browser blocked opening file in new tab.", "UNKNOWN");
  }

  return opened;
}

export async function downloadFile(input: DownloadFileInput): Promise<DownloadFileResult> {
  const signedUrl = sanitizeSignedUrl(input.signedUrl);

  if (!isSignedStorageUrl(signedUrl)) {
    throw new R2DownloadError("Invalid signed file URL.", "INVALID_URL");
  }

  const fallbackFileName = input.fileName?.trim() || extractFileNameFromSignedUrl(signedUrl) || "download";
  const openInNewTab = Boolean(input.openInNewTab);

  if (openInNewTab) {
    await openFileInNewTab({ signedUrl });
    return {
      fileName: fallbackFileName,
      openedInNewTab: true,
    };
  }

  const asBlob = input.asBlob ?? true;

  if (!asBlob) {
    triggerBrowserDownload(signedUrl, fallbackFileName);
    return {
      fileName: fallbackFileName,
    };
  }

  const timeoutMs = Math.max(1_000, input.timeoutMs ?? DEFAULT_TIMEOUT_MS);
  const timeoutController = createTimeoutSignal(timeoutMs);
  const signal = combineAbortSignals(input.signal, timeoutController.signal);

  try {
    const response = await storageClient.get(signedUrl, {
      responseType: "blob",
      withCredentials: false,
      signal,
    });
    timeoutController.dispose();

    const downloadedFileName =
      parseContentDispositionFileName(response.headers["content-disposition"]) || fallbackFileName;
    const blob = response.data as Blob;
    const objectUrl = URL.createObjectURL(blob);

    triggerBrowserDownload(objectUrl, downloadedFileName);
    window.setTimeout(() => {
      URL.revokeObjectURL(objectUrl);
    }, 0);

    return {
      fileName: downloadedFileName,
      blob,
    };
  } catch (error) {
    timeoutController.dispose();
    const normalized = normalizeDownloadError(error);

    if (input.fallbackToDirectUrl && (normalized.code === "CORS" || normalized.code === "NETWORK")) {
      triggerBrowserDownload(signedUrl, fallbackFileName);
      return {
        fileName: fallbackFileName,
      };
    }

    throw normalized;
  }
}

export function streamVideo(input: StreamVideoInput) {
  let activeSignedUrl = sanitizeSignedUrl(input.signedUrl);
  let activeExpiresAt = input.expiresAt ?? null;
  let refreshAttempts = 0;
  let refreshTimeoutId: number | null = null;
  const refreshBeforeExpiryMs = Math.max(5_000, input.refreshBeforeExpiryMs ?? 30_000);
  const maxRefreshRetries = Math.max(0, input.maxRefreshRetries ?? 2);

  if (!isSignedStorageUrl(activeSignedUrl)) {
    throw new R2DownloadError("Invalid signed video URL.", "INVALID_URL");
  }

  const attachSource = () => {
    if (input.videoElement.src !== activeSignedUrl) {
      input.videoElement.src = activeSignedUrl;
    }
  };

  const scheduleRefresh = () => {
    if (!activeExpiresAt || !input.onRefreshSignedUrl) {
      return;
    }

    if (refreshTimeoutId) {
      window.clearTimeout(refreshTimeoutId);
    }

    const refreshAt = new Date(activeExpiresAt).getTime() - Date.now() - refreshBeforeExpiryMs;
    const safeDelay = refreshAt <= 0 ? 0 : refreshAt;

    refreshTimeoutId = window.setTimeout(async () => {
      try {
        const next = await input.onRefreshSignedUrl?.();

        if (!next?.signedUrl) {
          return;
        }

        const currentTime = input.videoElement.currentTime;
        const wasPaused = input.videoElement.paused;

        activeSignedUrl = sanitizeSignedUrl(next.signedUrl);
        activeExpiresAt = next.expiresAt ?? null;
        attachSource();

        try {
          input.videoElement.currentTime = currentTime;
          if (!wasPaused) {
            void input.videoElement.play().catch(() => undefined);
          }
        } catch {
          // Ignore seek issues when source refresh happens near end of stream.
        }

        scheduleRefresh();
      } catch {
        input.onStreamError?.("Video access refresh failed.");
      }
    }, safeDelay);
  };

  const handleError = async () => {
    if (!input.onRefreshSignedUrl || refreshAttempts >= maxRefreshRetries) {
      input.onStreamError?.("Video playback failed. Please refresh access.");
      return;
    }

    refreshAttempts += 1;

    try {
      const next = await input.onRefreshSignedUrl();

      if (!next?.signedUrl) {
        throw new Error("No refreshed URL returned");
      }

      const currentTime = input.videoElement.currentTime;
      const wasPaused = input.videoElement.paused;

      activeSignedUrl = sanitizeSignedUrl(next.signedUrl);
      activeExpiresAt = next.expiresAt ?? null;
      attachSource();

      try {
        input.videoElement.currentTime = currentTime;
        if (!wasPaused) {
          void input.videoElement.play().catch(() => undefined);
        }
      } catch {
        // Ignore seek replay errors.
      }

      scheduleRefresh();
    } catch {
      input.onStreamError?.("Video playback failed. Please refresh access.");
    }
  };

  attachSource();
  scheduleRefresh();
  input.videoElement.addEventListener("error", handleError);

  return {
    dispose: () => {
      input.videoElement.removeEventListener("error", handleError);
      if (refreshTimeoutId) {
        window.clearTimeout(refreshTimeoutId);
      }
    },
  };
}
