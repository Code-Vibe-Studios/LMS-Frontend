"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CheckCircle2, CircleAlert, LoaderCircle, RefreshCcw, Video } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { RecordingStatusBadge } from "@/features/live-classes/components/recording-status-badge";
import { formatCountdownSeconds } from "@/features/live-classes/utils/live-class-format";
import { formatDateTime } from "@/lib/utils/format";
import type { RecordingResponse, RecordingStatus } from "@/features/live-classes/types/live-class";

type RecordingLifecycleClass = {
  autoRecordEnabled: boolean;
  recordingStatus: RecordingStatus;
  recordingProgressPercent?: number | null;
  recordingAvailabilityEtaSeconds?: number | null;
  recordingEstimatedAvailableAt?: string | null;
  recordingProcessingStartedAt?: string | null;
  recordingStatusMessage?: string | null;
  recordingFailureReason?: string | null;
  recording?: RecordingResponse | null;
};

export function RecordingLifecyclePanel({
  liveClass,
  availableHref,
  availableLabel = "Open recording",
  onRefresh,
}: {
  liveClass: RecordingLifecycleClass;
  availableHref?: string;
  availableLabel?: string;
  onRefresh?: () => void | Promise<unknown>;
}) {
  const [countdownSeconds, setCountdownSeconds] = useState<number | null>(liveClass.recordingAvailabilityEtaSeconds ?? null);

  useEffect(() => {
    setCountdownSeconds(liveClass.recordingAvailabilityEtaSeconds ?? null);
  }, [liveClass.recordingAvailabilityEtaSeconds, liveClass.recordingStatus]);

  useEffect(() => {
    if (liveClass.recordingStatus !== "PROCESSING" || countdownSeconds == null || countdownSeconds <= 0) {
      return;
    }

    const timeoutId = window.setTimeout(() => {
      setCountdownSeconds((current) => (current == null ? current : Math.max(0, current - 1)));
    }, 1000);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [countdownSeconds, liveClass.recordingStatus]);

  if (!liveClass.autoRecordEnabled) {
    return null;
  }

  if (liveClass.recordingStatus === "NOT_STARTED") {
    return (
      <Card className="space-y-4 border-ink-200/70 bg-white/80">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-ink-500">Recording standby</p>
            <h3 className="mt-2 text-2xl font-semibold text-ink-900">Recording not started</h3>
          </div>
          <RecordingStatusBadge status={liveClass.recordingStatus} />
        </div>
        <p className="text-sm leading-6 text-ink-600">
          {liveClass.recordingStatusMessage ?? "Server recording will be managed automatically when this class begins."}
        </p>
        <RecordingHelperText />
      </Card>
    );
  }

  if (liveClass.recordingStatus === "AVAILABLE") {
    return (
      <Card className="space-y-4 border-success-500/20 bg-success-50/70">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-success-700">Recording ready</p>
            <h3 className="mt-2 text-2xl font-semibold text-ink-900">Recording available</h3>
          </div>
          <RecordingStatusBadge status={liveClass.recordingStatus} />
        </div>
        <p className="text-sm leading-6 text-ink-600">
          {liveClass.recordingStatusMessage ?? "Recording is available for secure playback."}
        </p>
        <RecordingHelperText />
        <div className="grid gap-4 text-sm text-ink-500 sm:grid-cols-2">
          <MetadataItem label="Progress" value={`${Math.round(liveClass.recordingProgressPercent ?? 100)}%`} />
          <MetadataItem
            label="File"
            value={liveClass.recording?.originalFileName ?? liveClass.recording?.mimeType ?? "Recording ready"}
          />
        </div>
        {availableHref ? (
          <Link href={availableHref}>
            <Button type="button">
              <CheckCircle2 className="size-4" />
              {availableLabel}
            </Button>
          </Link>
        ) : null}
      </Card>
    );
  }

  if (liveClass.recordingStatus === "FAILED") {
    return (
      <Card className="space-y-4 border-danger-500/20 bg-danger-50/70">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-danger-500">Recording issue</p>
            <h3 className="mt-2 text-2xl font-semibold text-ink-900">Recording failed</h3>
          </div>
          <RecordingStatusBadge status={liveClass.recordingStatus} />
        </div>
        <div className="flex items-start gap-3 rounded-[24px] border border-danger-500/15 bg-white/70 px-4 py-4 text-sm text-danger-500">
          <CircleAlert className="mt-0.5 size-4 shrink-0" />
          <span>{liveClass.recordingFailureReason ?? "This recording could not finish processing."}</span>
        </div>
        <RecordingHelperText isFailed />
      </Card>
    );
  }

  const isProcessing = liveClass.recordingStatus === "PROCESSING";

  return (
    <Card className="space-y-4 border-warning-500/20 bg-warning-50/70">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-warning-700">
            {isProcessing ? "Recording processing" : "Recording active"}
          </p>
          <h3 className="mt-2 text-2xl font-semibold text-ink-900">
            {isProcessing ? "Recording is processing" : "Recording in progress"}
          </h3>
        </div>
        <RecordingStatusBadge status={liveClass.recordingStatus} />
      </div>

      <div className="flex items-start gap-3 rounded-[24px] border border-warning-500/15 bg-white/75 px-4 py-4 text-sm text-ink-600">
        {isProcessing ? <LoaderCircle className="mt-0.5 size-4 shrink-0 animate-spin text-warning-700" /> : <Video className="mt-0.5 size-4 shrink-0 text-warning-700" />}
        <span>
          {liveClass.recordingStatusMessage ??
            (isProcessing
              ? "Recording is processing. It may take a few minutes to appear."
              : "Recording is active and will be finalized once the session ends.")}
        </span>
      </div>

      <RecordingHelperText />

      {liveClass.recordingProgressPercent != null ? (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm font-medium text-ink-700">
            <span>Processing progress</span>
            <span>{Math.round(liveClass.recordingProgressPercent)}%</span>
          </div>
          <div className="h-2 rounded-full bg-white/90">
            <div
              className="h-2 rounded-full bg-warning-500 transition-[width] duration-500"
              style={{ width: `${Math.max(0, Math.min(liveClass.recordingProgressPercent, 100))}%` }}
            />
          </div>
        </div>
      ) : null}

      <div className="grid gap-4 text-sm text-ink-500 sm:grid-cols-2">
        {countdownSeconds != null ? <MetadataItem label="ETA" value={formatCountdownSeconds(countdownSeconds)} /> : null}
        {liveClass.recordingEstimatedAvailableAt ? (
          <MetadataItem label="Estimated ready" value={formatDateTime(liveClass.recordingEstimatedAvailableAt)} />
        ) : null}
        {liveClass.recordingProcessingStartedAt ? (
          <MetadataItem label="Processing started" value={formatDateTime(liveClass.recordingProcessingStartedAt)} />
        ) : null}
      </div>

      {onRefresh ? (
        <Button type="button" variant="outline" onClick={() => void onRefresh()}>
          <RefreshCcw className="size-4" />
          Refresh recording status
        </Button>
      ) : null}
    </Card>
  );
}

function RecordingHelperText({ isFailed = false }: { isFailed?: boolean }) {
  return (
    <div className="rounded-[24px] border border-white/70 bg-white/65 px-4 py-4 text-sm leading-6 text-ink-600">
      <p>Recordings are saved automatically after the class ends.</p>
      <p>Processing time depends on class duration.</p>
      <p>
        {isFailed
          ? "Ask an administrator to review the recording failure before students expect playback."
          : "Recording will appear under Recordings once available, and students will be notified by email."}
      </p>
    </div>
  );
}

function MetadataItem({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ink-400">{label}</p>
      <p className="mt-2 font-medium text-ink-900">{value || "—"}</p>
    </div>
  );
}
