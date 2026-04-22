"use client";

import type { ReactNode } from "react";

import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { LiveClassStatusBadge } from "@/features/live-classes/components/live-class-status-badge";
import { RecordingStatusBadge } from "@/features/live-classes/components/recording-status-badge";
import type { LiveClassSummaryResponse } from "@/features/live-classes/types/live-class";
import { formatCountdownSeconds, formatLiveClassTimeHint, formatLiveClassWindow } from "@/features/live-classes/utils/live-class-format";

export function LiveClassesList({
  items,
  isLoading,
  emptyTitle,
  emptyDescription,
  renderActions,
}: {
  items: LiveClassSummaryResponse[];
  isLoading?: boolean;
  emptyTitle: string;
  emptyDescription: string;
  renderActions: (session: LiveClassSummaryResponse) => ReactNode;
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
        <EmptyState title={emptyTitle} description={emptyDescription} />
      </Card>
    );
  }

  return (
    <div className="grid gap-4 xl:grid-cols-2">
      {items.map((session) => (
        <Card className="space-y-5" key={session.sessionId}>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-ocean-600">
                {session.batch.name} • {session.batch.courseTitle ?? "Course batch"}
              </p>
              <h3 className="mt-2 text-2xl font-semibold text-ink-900">{session.title}</h3>
              <p className="mt-3 text-sm leading-6 text-ink-500">{session.description}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <LiveClassStatusBadge status={session.status} />
              {session.autoRecordEnabled ? <RecordingStatusBadge status={session.recordingStatus} /> : null}
            </div>
          </div>

          <div className="grid gap-4 text-sm text-ink-500 sm:grid-cols-2">
            <MetadataItem label="Teacher" value={session.teacher.fullName} />
            <MetadataItem label="Schedule" value={formatLiveClassWindow(session.scheduledStartAt, session.scheduledEndAt)} />
            <MetadataItem label="Starts" value={formatLiveClassTimeHint(session.scheduledStartAt)} />
            <MetadataItem
              label="Attendance"
              value={session.attendanceCount != null ? `${session.attendanceCount} captured` : session.attendanceRequired ? "Required" : "Optional"}
            />
          </div>

          {session.autoRecordEnabled && session.recordingStatus === "PROCESSING" ? (
            <div className="rounded-[24px] border border-warning-500/15 bg-warning-50/70 px-4 py-4 text-sm text-ink-600">
              <p className="font-semibold text-ink-900">{session.recordingStatusMessage ?? "Recording is being prepared."}</p>
              <div className="mt-2 flex flex-wrap gap-4 text-xs font-medium uppercase tracking-[0.14em] text-ink-500">
                {session.recordingProgressPercent != null ? <span>Progress {Math.round(session.recordingProgressPercent)}%</span> : null}
                {session.recordingAvailabilityEtaSeconds != null ? <span>ETA {formatCountdownSeconds(session.recordingAvailabilityEtaSeconds)}</span> : null}
              </div>
            </div>
          ) : null}

          <div className="flex flex-wrap gap-3">{renderActions(session)}</div>
        </Card>
      ))}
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
