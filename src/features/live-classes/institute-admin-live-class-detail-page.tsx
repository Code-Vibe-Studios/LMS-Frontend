"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, Square, XCircle } from "lucide-react";
import { startTransition } from "react";
import { useRouter } from "next/navigation";

import { AttendanceDownloadButton } from "@/features/live-classes/components/attendance-download-button";
import { LiveClassStatusBadge } from "@/features/live-classes/components/live-class-status-badge";
import { RecordingLifecyclePanel } from "@/features/live-classes/components/recording-lifecycle-panel";
import { RecordingStatusBadge } from "@/features/live-classes/components/recording-status-badge";
import { RECORDING_STATUS_MAX_POLLS, RECORDING_STATUS_POLL_INTERVAL_MS } from "@/features/live-classes/constants";
import { useCancelLiveClass, useEndLiveClass, useLiveClass } from "@/features/live-classes/hooks/use-live-classes";
import { formatLiveClassWindow, getRecordingStatusLabel } from "@/features/live-classes/utils/live-class-format";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { InlineError } from "@/components/ui/inline-error";
import { PageHeader } from "@/components/ui/page-header";
import { getApiErrorMessage } from "@/lib/api/axios";
import { APP_ROUTES } from "@/lib/constants/routes";
import { formatDateTime } from "@/lib/utils/format";

export function InstituteAdminLiveClassDetailPage({ sessionId }: { sessionId: string }) {
  const router = useRouter();
  const [pollingInterval, setPollingInterval] = useState<number | false>(RECORDING_STATUS_POLL_INTERVAL_MS);
  const [postEndPollingActive, setPostEndPollingActive] = useState(false);
  const [postEndPollCount, setPostEndPollCount] = useState(0);
  const liveClassQuery = useLiveClass("institute-admin", sessionId, { refetchInterval: pollingInterval });
  const cancelMutation = useCancelLiveClass();
  const endMutation = useEndLiveClass();
  const liveClass = liveClassQuery.data;

  useEffect(() => {
    if (!liveClass) {
      return;
    }

    const nextInterval = liveClass.status === "LIVE" ? RECORDING_STATUS_POLL_INTERVAL_MS : false;
    setPollingInterval((current) => (current === nextInterval ? current : nextInterval));
  }, [liveClass]);

  useEffect(() => {
    if (!postEndPollingActive || !liveClass) {
      return;
    }

    if (liveClass.recordingStatus === "AVAILABLE" || liveClass.recordingStatus === "FAILED") {
      setPostEndPollingActive(false);
      return;
    }

    if (postEndPollCount >= RECORDING_STATUS_MAX_POLLS) {
      setPostEndPollingActive(false);
      return;
    }

    const timeoutId = window.setTimeout(() => {
      setPostEndPollCount((current) => current + 1);
      void liveClassQuery.refetch();
    }, RECORDING_STATUS_POLL_INTERVAL_MS);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [liveClass, liveClassQuery.refetch, postEndPollCount, postEndPollingActive]);

  if (liveClassQuery.isLoading && !liveClass) {
    return <div className="h-[620px] animate-pulse rounded-[32px] bg-ink-50" />;
  }

  if (liveClassQuery.isError || !liveClass) {
    return (
      <Card className="space-y-4">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-ocean-600">Live class</p>
        <h1 className="font-display text-4xl text-ink-900">Session unavailable</h1>
        <InlineError message={getApiErrorMessage(liveClassQuery.error, "We couldn't load this live class right now.")} />
        <Link href={APP_ROUTES.adminLiveClasses}>
          <Button type="button" variant="outline">
            <ArrowLeft className="size-4" />
            Back to live classes
          </Button>
        </Link>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        action={
          <div className="flex flex-wrap gap-3">
            <Link href={APP_ROUTES.adminLiveClasses}>
              <Button type="button" variant="outline">
                <ArrowLeft className="size-4" />
                Back to list
              </Button>
            </Link>
            <AttendanceDownloadButton sessionId={liveClass.sessionId} />
            {liveClass.status === "SCHEDULED" ? (
              <Button
                isLoading={cancelMutation.isPending}
                type="button"
                variant="outline"
                onClick={async () => {
                  await cancelMutation.mutateAsync(liveClass.sessionId);
                  startTransition(() => {
                    router.refresh();
                  });
                }}
              >
                <XCircle className="size-4" />
                Cancel session
              </Button>
            ) : null}
            {liveClass.status === "LIVE" ? (
              <Button
                isLoading={endMutation.isPending}
                type="button"
                variant="danger"
                onClick={async () => {
                  await endMutation.mutateAsync({ scope: "institute-admin", sessionId: liveClass.sessionId });
                  setPostEndPollCount(0);
                  setPostEndPollingActive(true);
                  await liveClassQuery.refetch();
                  startTransition(() => {
                    router.refresh();
                  });
                }}
              >
                <Square className="size-4" />
                End session
              </Button>
            ) : null}
          </div>
        }
        description="Review the scheduled window, host assignment, attendance readiness, and recording lifecycle for this class."
        eyebrow="Institute operations"
        title={liveClass.title}
      />

      <RecordingLifecyclePanel liveClass={liveClass} onRefresh={() => liveClassQuery.refetch()} />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.4fr)_420px]">
        <Card className="space-y-5">
          <div className="flex flex-wrap gap-2">
            <LiveClassStatusBadge status={liveClass.status} />
            {liveClass.autoRecordEnabled ? <RecordingStatusBadge status={liveClass.recordingStatus} /> : null}
          </div>
          <p className="text-sm leading-7 text-ink-500">{liveClass.description}</p>
          <div className="grid gap-4 text-sm text-ink-500 sm:grid-cols-2">
            <MetadataItem label="Batch" value={liveClass.batch.name} />
            <MetadataItem label="Course" value={liveClass.courseTitle || liveClass.batch.courseTitle || "—"} />
            <MetadataItem label="Teacher" value={liveClass.teacher.fullName} />
            <MetadataItem label="Window" value={formatLiveClassWindow(liveClass.scheduledStartAt, liveClass.scheduledEndAt)} />
            <MetadataItem label="Auto recording" value={liveClass.autoRecordEnabled ? "Enabled" : "Disabled"} />
            <MetadataItem label="Attendance" value={liveClass.attendanceRequired ? "Required" : "Optional"} />
          </div>
        </Card>

        <Card className="space-y-4">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-ocean-600">Operational summary</p>
          <div className="grid gap-4 text-sm text-ink-500">
            <MetadataItem label="Scheduled start" value={formatDateTime(liveClass.scheduledStartAt)} />
            <MetadataItem label="Scheduled end" value={formatDateTime(liveClass.scheduledEndAt)} />
            <MetadataItem label="Actual start" value={formatDateTime(liveClass.actualStartAt)} />
            <MetadataItem label="Actual end" value={formatDateTime(liveClass.actualEndAt)} />
            <MetadataItem label="Participants" value={liveClass.participantCount != null ? String(liveClass.participantCount) : "—"} />
            <MetadataItem label="Attendance captured" value={liveClass.attendanceCount != null ? String(liveClass.attendanceCount) : "—"} />
            <MetadataItem label="Recording status" value={getRecordingStatusLabel(liveClass.recordingStatus)} />
            <MetadataItem label="Recording availability" value={formatRecordingAvailability(liveClass)} />
            <MetadataItem label="Recording file" value={liveClass.recording?.originalFileName ?? "—"} />
            <MetadataItem label="Created by" value={liveClass.createdByAdminName} />
            <MetadataItem label="Room name" value={liveClass.roomName} />
          </div>
        </Card>
      </div>
    </div>
  );
}

function formatRecordingAvailability(liveClass: {
  recordingStatus: string;
  recording?: { playbackReady: boolean; visibleToStudents: boolean } | null;
}) {
  if (liveClass.recordingStatus === "AVAILABLE" && liveClass.recording?.playbackReady) {
    return liveClass.recording.visibleToStudents ? "Available to students" : "Available, not visible to students";
  }

  if (liveClass.recordingStatus === "PROCESSING") {
    return "Processing";
  }

  if (liveClass.recordingStatus === "FAILED") {
    return "Failed";
  }

  return "Not available";
}

function MetadataItem({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ink-400">{label}</p>
      <p className="mt-2 font-medium text-ink-900">{value || "—"}</p>
    </div>
  );
}
