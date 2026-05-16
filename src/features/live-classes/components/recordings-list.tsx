"use client";

import Link from "next/link";

import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { RecordingStatusBadge } from "@/features/live-classes/components/recording-status-badge";
import type { RecordingResponse } from "@/features/live-classes/types/live-class";
import { formatDurationSeconds } from "@/features/live-classes/utils/live-class-format";
import { formatDateTime } from "@/lib/utils/format";

export function RecordingsList({
  items,
  isLoading,
  buildHref,
}: {
  items: RecordingResponse[];
  isLoading?: boolean;
  buildHref: (recording: RecordingResponse) => string;
}) {
  if (isLoading) {
    return (
      <div className="grid gap-4 xl:grid-cols-2">
        {Array.from({ length: 4 }).map((_, index) => (
          <div className="h-64 animate-pulse rounded-[28px] bg-ink-50" key={index} />
        ))}
      </div>
    );
  }

  if (!items.length) {
    return (
      <Card>
        <EmptyState
          title="No recordings available yet"
          description="Recorded live classes for your assigned batches will appear here after processing finishes."
        />
      </Card>
    );
  }

  const availableItems = items.filter((recording) => recording.status === "AVAILABLE");
  const processingItems = items.filter((recording) => recording.status === "PROCESSING");

  return (
    <div className="grid gap-4 xl:grid-cols-2">
      {processingItems.map((recording) => (
        <RecordingCard
          key={recording.recordingId}
          recording={recording}
          description="Recording is still processing. It may take a few minutes to appear."
        />
      ))}
      {availableItems.map((recording) => (
        <Link href={buildHref(recording)} key={recording.recordingId}>
          <RecordingCard recording={recording} />
        </Link>
      ))}
    </div>
  );
}

function RecordingCard({
  recording,
  description,
}: {
  recording: RecordingResponse;
  description?: string;
}) {
  return (
    <Card className="h-full space-y-5 transition hover:-translate-y-0.5 hover:border-ocean-200">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-ocean-600">
            {recording.batchName} • {recording.courseTitle || "Course batch"}
          </p>
          <h3 className="mt-2 text-2xl font-semibold text-ink-900">{recording.sessionTitle}</h3>
          <p className="mt-3 text-sm leading-6 text-ink-500">
            {description ?? recording.originalFileName}
          </p>
        </div>
        <RecordingStatusBadge status={recording.status} />
      </div>

      <div className="grid gap-4 text-sm text-ink-500 sm:grid-cols-2">
        <MetadataItem label="Format" value={recording.mimeType} />
        <MetadataItem label="Duration" value={formatDurationSeconds(recording.durationSeconds)} />
        <MetadataItem label="Recorded at" value={formatDateTime(recording.recordingStartedAt ?? recording.createdAt)} />
        <MetadataItem label="Playback" value={recording.playbackReady ? "Ready" : "Processing"} />
      </div>
    </Card>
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
