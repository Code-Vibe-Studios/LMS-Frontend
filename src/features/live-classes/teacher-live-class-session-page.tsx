"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, Play, RefreshCcw, Square } from "lucide-react";
import { startTransition } from "react";
import { useRouter } from "next/navigation";

import { JitsiSessionEmbed } from "@/features/live-classes/components/jitsi-session-embed";
import { LiveClassStatusBadge } from "@/features/live-classes/components/live-class-status-badge";
import { RecordingLifecyclePanel } from "@/features/live-classes/components/recording-lifecycle-panel";
import { RecordingStatusBadge } from "@/features/live-classes/components/recording-status-badge";
import { useEndLiveClass, useLiveClass, useLiveClassMeeting, useStartLiveClass, useTeacherParticipantEvent } from "@/features/live-classes/hooks/use-live-classes";
import type { LiveClassParticipantEvent, LiveClassRole } from "@/features/live-classes/types/live-class";
import { formatLiveClassWindow } from "@/features/live-classes/utils/live-class-format";
import { useTeacherAssignmentsQuery } from "@/features/content/hooks/use-content-selectors";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { InlineError } from "@/components/ui/inline-error";
import { PageHeader } from "@/components/ui/page-header";
import { getApiErrorMessage } from "@/lib/api/axios";
import { APP_ROUTES } from "@/lib/constants/routes";
import { formatDateTime } from "@/lib/utils/format";

type JitsiApiLike = {
  executeCommand: (command: string, ...args: unknown[]) => void;
  stopRecording?: (mode: "file" | "stream") => void;
};

export function TeacherLiveClassSessionPage({ sessionId }: { sessionId: string }) {
  const router = useRouter();
  const assignmentsQuery = useTeacherAssignmentsQuery();
  const [showMeeting, setShowMeeting] = useState(false);
  const [participantCount, setParticipantCount] = useState<number | null>(null);
  const [pollingInterval, setPollingInterval] = useState<number | false>(20_000);
  const jitsiApiRef = useRef<JitsiApiLike | null>(null);
  const liveClassQuery = useLiveClass("teacher", sessionId, { refetchInterval: pollingInterval });
  const startMutation = useStartLiveClass();
  const endMutation = useEndLiveClass();
  const participantEventMutation = useTeacherParticipantEvent({ silent: true });
  const liveClass = liveClassQuery.data;
  const isAssignedToBatch = useMemo(() => {
    if (!liveClass) {
      return false;
    }

    return (assignmentsQuery.data?.batches ?? []).some((batch) => batch.id === liveClass.batch.id);
  }, [assignmentsQuery.data?.batches, liveClass]);
  const meetingQuery = useLiveClassMeeting(
    "teacher",
    sessionId,
    {
      enabled: Boolean(liveClass && isAssignedToBatch && (liveClass.status === "LIVE" || showMeeting)),
    },
  );
  const canOpenMeeting = Boolean(
    meetingQuery.data && (meetingQuery.data.canStart || meetingQuery.data.canJoin || meetingQuery.data.role === "TEACHER"),
  );
  const canLaunch =
    isAssignedToBatch &&
    (liveClass?.status === "SCHEDULED" || liveClass?.status === "LIVE") &&
    Boolean(liveClass);
  const shouldShowMeeting = showMeeting || (liveClass?.status === "LIVE" && canOpenMeeting);

  useEffect(() => {
    if (!liveClass) {
      return;
    }

    const nextInterval = liveClass.status === "LIVE" || liveClass.recordingStatus === "PROCESSING" ? 20_000 : false;
    setPollingInterval((current) => (current === nextInterval ? current : nextInterval));
  }, [liveClass]);

  useEffect(() => {
    if (!showMeeting && liveClass?.status === "LIVE" && canOpenMeeting) {
      setShowMeeting(true);
    }
  }, [canOpenMeeting, liveClass?.status, showMeeting]);

  function toKnownRole(value?: string): LiveClassRole | undefined {
    if (value === "INSTITUTE_ADMIN" || value === "TEACHER" || value === "STUDENT") {
      return value;
    }

    return undefined;
  }

  function toNumericUserId(value?: string) {
    if (!value) {
      return undefined;
    }

    const parsed = Number(value);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : undefined;
  }

  function captureParticipantEvent(eventType: "JOIN" | "LEAVE", payload?: LiveClassParticipantEvent, fallbackRole?: LiveClassRole) {
    participantEventMutation.mutate({
      sessionId,
      payload: {
        eventType,
        eventAt: new Date().toISOString(),
        role: toKnownRole(payload?.role) ?? fallbackRole,
        userId: toNumericUserId(payload?.participantId ?? payload?.id),
      },
    });
  }

  if (liveClassQuery.isLoading && !liveClass) {
    return <div className="h-[720px] animate-pulse rounded-[32px] bg-ink-50" />;
  }

  if (liveClassQuery.isError || !liveClass) {
    return (
      <Card className="space-y-4">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-ocean-600">Teacher live class</p>
        <h1 className="font-display text-4xl text-ink-900">Session unavailable</h1>
        <InlineError message={getApiErrorMessage(liveClassQuery.error, "We couldn't load this live class right now.")} />
        <Link href={APP_ROUTES.teacherLiveClasses}>
          <Button type="button" variant="outline">
            <ArrowLeft className="size-4" />
            Back to live classes
          </Button>
        </Link>
      </Card>
    );
  }

  if (!assignmentsQuery.isLoading && !isAssignedToBatch) {
    return (
      <Card className="space-y-4">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-ocean-600">Teacher live class</p>
        <h1 className="font-display text-4xl text-ink-900">Access denied</h1>
        <InlineError message="You are not assigned to the batch for this live class." />
        <Link href={APP_ROUTES.teacherLiveClasses}>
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
            <Link href={APP_ROUTES.teacherLiveClasses}>
              <Button type="button" variant="outline">
                <ArrowLeft className="size-4" />
                Back to live classes
              </Button>
            </Link>
            {canLaunch && !shouldShowMeeting ? (
              <Button
                isLoading={startMutation.isPending}
                type="button"
                onClick={async () => {
                  if (liveClass.status === "SCHEDULED") {
                    await startMutation.mutateAsync(liveClass.sessionId);
                    await liveClassQuery.refetch();
                  }

                  await meetingQuery.refetch();
                  setShowMeeting(true);
                }}
              >
                <Play className="size-4" />
                {liveClass.status === "LIVE" ? "Open classroom" : "Start session"}
              </Button>
            ) : null}
            {(liveClass.status === "LIVE" || shouldShowMeeting) ? (
              <Button
                isLoading={endMutation.isPending}
                type="button"
                variant="danger"
                onClick={async () => {
                  try {
                    jitsiApiRef.current?.stopRecording?.("file");
                  } catch {
                    // noop
                  }

                  await endMutation.mutateAsync({ scope: "teacher", sessionId: liveClass.sessionId });

                  try {
                    jitsiApiRef.current?.executeCommand("hangup");
                  } catch {
                    // noop
                  }

                  startTransition(() => {
                    router.push(APP_ROUTES.teacherLiveClasses);
                  });
                }}
              >
                <Square className="size-4" />
                End session
              </Button>
            ) : null}
          </div>
        }
        description="Start the session from the LMS first, then host the live classroom with the permissions assigned to this batch."
        eyebrow="Teacher workspace"
        title={liveClass.title}
      />

      {meetingQuery.isError && shouldShowMeeting ? (
        <InlineError message={getApiErrorMessage(meetingQuery.error, "Unable to load the secure live classroom.")} />
      ) : null}

      <RecordingLifecyclePanel liveClass={liveClass} onRefresh={() => liveClassQuery.refetch()} />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.35fr)_420px]">
        <div className="space-y-6">
          {shouldShowMeeting && meetingQuery.data ? (
            <JitsiSessionEmbed
              meeting={meetingQuery.data}
              mode="teacher"
              onApiReady={(api) => {
                jitsiApiRef.current = api;
              }}
              onJoined={() => {
                captureParticipantEvent("JOIN", undefined, "TEACHER");
                void liveClassQuery.refetch();
              }}
              onLeft={() => {
                captureParticipantEvent("LEAVE", undefined, "TEACHER");
              }}
              onMeetingClosed={() => {
                startTransition(() => {
                  router.push(APP_ROUTES.teacherLiveClasses);
                });
              }}
              onParticipantJoined={(payload) => {
                captureParticipantEvent("JOIN", payload);
                setParticipantCount((previous) => (previous ?? liveClass.participantCount ?? 1) + 1);
              }}
              onParticipantLeft={(payload) => {
                captureParticipantEvent("LEAVE", payload);
                setParticipantCount((previous) => Math.max((previous ?? liveClass.participantCount ?? 1) - 1, 0));
              }}
            />
          ) : (
            <Card className="space-y-4">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-ocean-600">Hosting status</p>
              <h3 className="text-2xl font-semibold text-ink-900">
                {liveClass.status === "LIVE"
                  ? "Session is live"
                  : liveClass.status === "SCHEDULED"
                    ? "Session is ready to start"
                    : liveClass.status === "COMPLETED"
                      ? "Session has ended"
                      : liveClass.status === "CANCELLED"
                        ? "Session was cancelled"
                        : "Session is unavailable"}
              </h3>
              <p className="text-sm leading-6 text-ink-500">
                {liveClass.status === "LIVE"
                  ? "Your classroom is live. It opens automatically here so you can keep teaching without an extra join step."
                  : liveClass.status === "SCHEDULED"
                    ? liveClass.autoRecordEnabled
                      ? "Start the session when you're ready. Recording begins as the meeting opens and stops when the session ends."
                      : "Start the session when you're ready. Recording is disabled for this class, so students should not expect playback later."
                    : liveClass.status === "COMPLETED"
                      ? "This live class has already been completed."
                      : liveClass.status === "CANCELLED"
                        ? "This live class was cancelled by your institute."
                        : "This live class cannot be launched right now."}
              </p>
              {canLaunch ? (
                <Button
                  isLoading={startMutation.isPending}
                  type="button"
                  onClick={async () => {
                    if (liveClass.status === "SCHEDULED") {
                      await startMutation.mutateAsync(liveClass.sessionId);
                      await liveClassQuery.refetch();
                    }

                    await meetingQuery.refetch();
                    setShowMeeting(true);
                  }}
                >
                  <Play className="size-4" />
                  {liveClass.status === "LIVE" ? "Open classroom" : "Start session"}
                </Button>
              ) : null}
            </Card>
          )}
        </div>

        <div className="space-y-6">
          <Card className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <LiveClassStatusBadge status={liveClass.status} />
              {liveClass.autoRecordEnabled ? <RecordingStatusBadge status={liveClass.recordingStatus} /> : null}
            </div>
            <div className="grid gap-4 text-sm text-ink-500 sm:grid-cols-2">
              <MetadataItem label="Batch" value={liveClass.batch.name} />
              <MetadataItem label="Course" value={liveClass.courseTitle || liveClass.batch.courseTitle || "—"} />
              <MetadataItem label="Schedule" value={formatLiveClassWindow(liveClass.scheduledStartAt, liveClass.scheduledEndAt)} />
              <MetadataItem label="Auto recording" value={liveClass.autoRecordEnabled ? "Enabled" : "Disabled"} />
              <MetadataItem label="Participants" value={String(participantCount ?? liveClass.participantCount ?? 0)} />
              <MetadataItem label="Attendance" value={liveClass.attendanceRequired ? "Required" : "Optional"} />
              <MetadataItem label="Started" value={formatDateTime(liveClass.actualStartAt)} />
            </div>
          </Card>

          <Card className="space-y-4">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-ocean-600">Class details</p>
            <p className="text-sm leading-7 text-ink-500">{liveClass.description}</p>
            <Button type="button" variant="outline" onClick={() => void liveClassQuery.refetch()}>
              <RefreshCcw className="size-4" />
              Refresh session state
            </Button>
          </Card>
        </div>
      </div>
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
