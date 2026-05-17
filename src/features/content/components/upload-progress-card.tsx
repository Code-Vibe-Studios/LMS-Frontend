import { AlertTriangle, CheckCircle2, CloudUpload, LoaderCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { UploadProgressState } from "@/features/content/types/content";

function getPhaseIcon(phase: UploadProgressState["phase"]) {
  switch (phase) {
    case "error":
      return AlertTriangle;
    case "cancelled":
      return AlertTriangle;
    case "success":
      return CheckCircle2;
    case "idle":
      return CloudUpload;
    default:
      return LoaderCircle;
  }
}

export function UploadProgressCard({
  uploadState,
  onRetry,
  onReset,
}: {
  uploadState: UploadProgressState;
  onRetry?: () => void;
  onReset?: () => void;
}) {
  const Icon = getPhaseIcon(uploadState.phase);
  const progressWidth = `${Math.max(0, Math.min(uploadState.progress, 100))}%`;
  const isWorking = uploadState.phase === "initiating" || uploadState.phase === "uploading" || uploadState.phase === "finalizing";

  return (
    <Card className="space-y-5">
      <div className="flex items-start gap-4">
        <div
          className={
            uploadState.phase === "error"
              ? "rounded-full bg-danger-50 p-3 text-danger-500"
              : uploadState.phase === "cancelled"
                ? "rounded-full bg-sand-50 p-3 text-ocean-600"
              : uploadState.phase === "success"
                ? "rounded-full bg-success-50 p-3 text-success-500"
                : "rounded-full bg-ocean-100 p-3 text-ocean-600"
          }
        >
          <Icon className={isWorking ? "size-5 animate-spin" : "size-5"} />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-ocean-600">Upload progress</p>
          <h3 className="mt-2 text-xl font-semibold text-ink-900">
            {uploadState.phase === "success"
              ? "Upload completed"
              : uploadState.phase === "cancelled"
                ? "Upload cancelled"
              : uploadState.phase === "error"
                ? "Upload interrupted"
                : "Secure file transfer"}
          </h3>
          <p className="mt-2 text-sm leading-6 text-ink-500">{uploadState.message}</p>
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between text-sm font-medium text-ink-500">
          <span>{uploadState.phase === "idle" ? "Waiting to start" : "Progress"}</span>
          <span>{Math.round(uploadState.progress)}%</span>
        </div>
        <div className="h-3 overflow-hidden rounded-full bg-ink-100">
          <div
            className={
              uploadState.phase === "error"
                ? "h-full rounded-full bg-danger-500 transition-all"
                : uploadState.phase === "cancelled"
                  ? "h-full rounded-full bg-sand-200 transition-all"
                : uploadState.phase === "success"
                  ? "h-full rounded-full bg-success-500 transition-all"
                  : "h-full rounded-full bg-ocean-500 transition-all"
            }
            style={{ width: progressWidth }}
          />
        </div>
      </div>

      {uploadState.errorMessage ? (
        <div className="rounded-[24px] border border-danger-500/15 bg-danger-50 px-4 py-4 text-sm leading-6 text-danger-500">
          {uploadState.errorMessage}
        </div>
      ) : null}

      {uploadState.uploadId || uploadState.contentId ? (
        <div className="grid gap-3 rounded-[24px] border border-ink-100 bg-white/70 px-4 py-4 text-sm text-ink-500 sm:grid-cols-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-ink-400">Content ID</p>
            <p className="mt-2 font-medium text-ink-900">{uploadState.contentId ?? "Pending"}</p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-ink-400">Upload session</p>
            <p className="mt-2 font-medium text-ink-900">{uploadState.uploadId ?? "Pending"}</p>
          </div>
        </div>
      ) : null}

      {typeof uploadState.totalFiles === "number" ? (
        <div className="grid gap-3 rounded-[24px] border border-ink-100 bg-white/70 px-4 py-4 text-sm text-ink-500 sm:grid-cols-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-ink-400">Queued</p>
            <p className="mt-2 font-medium text-ink-900">{uploadState.totalFiles}</p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-ink-400">Completed</p>
            <p className="mt-2 font-medium text-ink-900">{uploadState.completedFiles ?? 0}</p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-ink-400">Failed</p>
            <p className="mt-2 font-medium text-ink-900">{uploadState.failedFiles ?? 0}</p>
          </div>
        </div>
      ) : null}

      {uploadState.phase === "error" || uploadState.phase === "success" || uploadState.phase === "cancelled" ? (
        <div className="flex flex-wrap gap-3">
          {(uploadState.phase === "error" || (uploadState.failedFiles ?? 0) > 0) && onRetry ? (
            <Button type="button" variant="primary" onClick={onRetry}>
              Retry upload
            </Button>
          ) : null}
          {onReset ? (
            <Button type="button" variant="outline" onClick={onReset}>
              Reset panel
            </Button>
          ) : null}
        </div>
      ) : null}
    </Card>
  );
}
