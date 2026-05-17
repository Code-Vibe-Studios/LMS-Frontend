"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, Play, RefreshCcw, Square } from "lucide-react";

import { JitsiSessionEmbed } from "@/features/live-classes/components/jitsi-session-embed";
import { LiveClassStatusBadge } from "@/features/live-classes/components/live-class-status-badge";
import { RecordingLifecyclePanel } from "@/features/live-classes/components/recording-lifecycle-panel";
import { RecordingStatusBadge } from "@/features/live-classes/components/recording-status-badge";
import { RECORDING_STATUS_MAX_POLLS, RECORDING_STATUS_POLL_INTERVAL_MS } from "@/features/live-classes/constants";
import { useEndLiveClass, useLiveClass, useLiveClassMeeting, useStartLiveClass, useTeacherParticipantEvent, useTeacherRecordingEvent } from "@/features/live-classes/hooks/use-live-classes";
import type { LiveClassParticipantEvent, LiveClassRecordingEventType, LiveClassRole, RecordingStatus } from "@/features/live-classes/types/live-class";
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
};

export function TeacherLiveClassSessionPage({ sessionId }: { sessionId: string }) {
  const assignmentsQuery = useTeacherAssignmentsQuery();
  const [showMeeting, setShowMeeting] = useState(false);
  const [participantCount, setParticipantCount] = useState<number | null>(null);
  const [pollingInterval, setPollingInterval] = useState<number | false>(RECORDING_STATUS_POLL_INTERVAL_MS);
  const [postEndPollingActive, setPostEndPollingActive] = useState(false);
  const [postEndPollCount, setPostEndPollCount] = useState(0);
  const [jitsiNotice, setJitsiNotice] = useState<string | null>(null);
  const [localRecordingStatus, setLocalRecordingStatus] = useState<RecordingStatus | null>(null);
  const [localRecordingMessage, setLocalRecordingMessage] = useState<string | null>(null);
  const jitsiApiRef = useRef<JitsiApiLike | null>(null);
  const endingSessionRef = useRef(false);
  const recordingEventSentRef = useRef<Record<LiveClassRecordingEventType, boolean>>({
    RECORDING_STARTED: false,
    RECORDING_STOPPED: false,
    RECORDING_FAILED: false,
  });
  const liveClassQuery = useLiveClass("teacher", sessionId, { refetchInterval: pollingInterval });
  const startMutation = useStartLiveClass();
  const endMutation = useEndLiveClass();
  const participantEventMutation = useTeacherParticipantEvent({ silent: true });
  const recordingEventMutation = useTeacherRecordingEvent({ silent: true });
  const liveClass = liveClassQuery.data;
  const effectiveRecordingStatus = getEffectiveRecordingStatus(liveClass?.recordingStatus, localRecordingStatus);
  const displayLiveClass = useMemo(
    () =>
      liveClass
        ? {
            ...liveClass,
            recordingStatus: effectiveRecordingStatus,
            recordingStatusMessage: localRecordingMessage ?? liveClass.recordingStatusMessage,
          }
        : undefined,
    [effectiveRecordingStatus, liveClass, localRecordingMessage],
  );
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
  const meetingRoomName = meetingQuery.data?.roomName.trim() ?? "";
  const liveClassRoomName = liveClass?.roomName.trim() ?? "";
  const meetingRoomMismatch = Boolean(meetingRoomName && liveClassRoomName && meetingRoomName !== liveClassRoomName);
  const meetingRole = meetingQuery.data?.role.toUpperCase();
  const canOpenMeeting = Boolean(
    meetingQuery.data &&
      meetingRoomName &&
      !meetingRoomMismatch &&
      (meetingQuery.data.canStart ||
        meetingQuery.data.canJoin ||
        meetingRole === "TEACHER" ||
        meetingRole === "HOST" ||
        meetingRole === "MODERATOR"),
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

    const nextInterval = liveClass.status === "LIVE" ? RECORDING_STATUS_POLL_INTERVAL_MS : false;
    setPollingInterval((current) => (current === nextInterval ? current : nextInterval));
  }, [liveClass]);

  useEffect(() => {
    if (!showMeeting && liveClass?.status === "LIVE" && canOpenMeeting && !endingSessionRef.current) {
      setShowMeeting(true);
    }
  }, [canOpenMeeting, liveClass?.status, showMeeting]);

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

  useEffect(() => {
    if (!liveClass || !localRecordingStatus) {
      return;
    }

    if (
      liveClass.recordingStatus === "AVAILABLE" ||
      liveClass.recordingStatus === "FAILED" ||
      getRecordingStatusRank(liveClass.recordingStatus) >= getRecordingStatusRank(localRecordingStatus)
    ) {
      setLocalRecordingStatus(null);
      setLocalRecordingMessage(null);
    }
  }, [liveClass, localRecordingStatus]);

  const meetingPayloadError = meetingQuery.data
    ? !meetingRoomName
      ? "The backend meeting payload did not include a room name for this live class."
      : meetingRoomMismatch
        ? "The backend meeting room does not match the live class room name. Refresh the session state before opening the classroom."
        : null
    : null;
  const meetingReturnPath = toLmsPath(meetingQuery.data?.returnUrl) ?? APP_ROUTES.teacherLiveClassDetail(liveClass?.sessionId ?? sessionId);

  function toKnownRole(value?: string): LiveClassRole | undefined {
    if (value === "INSTITUTE_ADMIN" || value === "MANAGER" || value === "TEACHER" || value === "STUDENT") {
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

  async function captureRecordingEvent(
    eventType: LiveClassRecordingEventType,
    nextStatus: RecordingStatus,
    statusMessage: string,
    jitsiSessionId?: string | null,
  ) {
    if (recordingEventSentRef.current[eventType]) {
      return;
    }

    const roomName = meetingRoomName || liveClassRoomName;

    if (!roomName) {
      setJitsiNotice("Recording status changed, but the LMS could not update the backend because the room name is missing.");
      return;
    }

    recordingEventSentRef.current[eventType] = true;
    setLocalRecordingStatus(nextStatus);
    setLocalRecordingMessage(statusMessage);

    if (nextStatus === "PROCESSING" || nextStatus === "FAILED") {
      setPostEndPollCount(0);
      setPostEndPollingActive(nextStatus === "PROCESSING");
    }

    try {
      await recordingEventMutation.mutateAsync({
        sessionId: liveClass?.sessionId ?? sessionId,
        payload: {
          eventType,
          roomName,
          ...(jitsiSessionId ? { sessionId: jitsiSessionId } : {}),
        },
      });
      await liveClassQuery.refetch();
    } catch (error) {
      recordingEventSentRef.current[eventType] = false;
      setJitsiNotice(getApiErrorMessage(error, "Recording status changed, but the LMS could not update the backend status."));
    }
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

                  endingSessionRef.current = false;
                  setJitsiNotice(null);
                  setLocalRecordingStatus(null);
                  setLocalRecordingMessage(null);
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
                  endingSessionRef.current = true;
                  try {
                    await endMutation.mutateAsync({ scope: "teacher", sessionId: liveClass.sessionId });
                  } catch {
                    endingSessionRef.current = false;
                    return;
                  }

                  try {
                    jitsiApiRef.current?.executeCommand("hangup");
                  } catch {
                    // noop
                  }

                  if (
                    liveClass.autoRecordEnabled &&
                    (displayLiveClass ?? liveClass).recordingStatus !== "AVAILABLE" &&
                    (displayLiveClass ?? liveClass).recordingStatus !== "FAILED"
                  ) {
                    void captureRecordingEvent(
                      "RECORDING_STOPPED",
                      "PROCESSING",
                      "Recording is processing. It may take a few minutes to appear.",
                    );
                  }

                  setShowMeeting(false);
                  jitsiApiRef.current = null;
                  setPostEndPollCount(0);
                  setPostEndPollingActive(true);
                  await liveClassQuery.refetch();
                }}
              >
                <Square className="size-4" />
                End session
              </Button>
            ) : null}
          </div>
        }
        description="Start the session from the LMS first, then host the live classroom with the permissions assigned to this batch. Recordings are saved automatically after the class ends."
        eyebrow="Teacher workspace"
        title={liveClass.title}
      />

      {meetingQuery.isError && shouldShowMeeting ? (
        <InlineError message={getApiErrorMessage(meetingQuery.error, "Unable to load the secure live classroom.")} />
      ) : null}

      {meetingPayloadError && (shouldShowMeeting || liveClass.status === "LIVE") ? <InlineError message={meetingPayloadError} /> : null}
      {jitsiNotice ? <InlineError message={jitsiNotice} /> : null}

      <RecordingLifecyclePanel liveClass={displayLiveClass ?? liveClass} onRefresh={() => liveClassQuery.refetch()} />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.35fr)_420px]">
        <div className="space-y-6">
          {shouldShowMeeting && meetingQuery.data && canOpenMeeting ? (
            <JitsiSessionEmbed
              autoRecordingEnabled={meetingQuery.data.autoRecordingEnabled || liveClass.autoRecordEnabled}
              meeting={meetingQuery.data}
              mode="teacher"
              recordingStatus={(displayLiveClass ?? liveClass).recordingStatus}
              returnTo={meetingReturnPath}
              onApiReady={(api) => {
                jitsiApiRef.current = api;
              }}
              onAutoRecordingError={(message) => {
                setJitsiNotice(message);
              }}
              onJoined={() => {
                setJitsiNotice(null);
                captureParticipantEvent("JOIN", undefined, "TEACHER");
                void liveClassQuery.refetch();
              }}
              onLeft={() => {
                captureParticipantEvent("LEAVE", undefined, "TEACHER");
              }}
              onMeetingClosed={() => {
                setShowMeeting(false);
                jitsiApiRef.current = null;
              }}
              onRecordingStarted={(payload) => {
                setJitsiNotice(null);
                void captureRecordingEvent(
                  "RECORDING_STARTED",
                  "RECORDING",
                  "Recording in progress.",
                  payload?.sessionId,
                );
              }}
              onRecordingStopped={(payload) => {
                void captureRecordingEvent(
                  "RECORDING_STOPPED",
                  "PROCESSING",
                  "Recording is processing. It may take a few minutes to appear.",
                  payload?.sessionId,
                );
              }}
              onRecordingFailed={(payload) => {
                void captureRecordingEvent(
                  "RECORDING_FAILED",
                  "FAILED",
                  "Recording failed. The LMS will keep checking for backend updates.",
                  payload?.sessionId,
                );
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
                      ? "Start the session when you're ready. Recording is processed and stored automatically after the class ends."
                      : "Start the session when you're ready. Recording is disabled for this class, so students should not expect playback later."
                    : liveClass.status === "COMPLETED"
                      ? liveClass.autoRecordEnabled
                        ? "This live class has ended. Recording may take a few minutes to appear."
                        : "This live class has already been completed."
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

                    endingSessionRef.current = false;
                    setJitsiNotice(null);
                    setLocalRecordingStatus(null);
                    setLocalRecordingMessage(null);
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
              {liveClass.autoRecordEnabled ? <RecordingStatusBadge status={(displayLiveClass ?? liveClass).recordingStatus} /> : null}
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

function toLmsPath(returnUrl?: string | null) {
  if (!returnUrl?.trim()) {
    return null;
  }

  if (returnUrl.startsWith("/")) {
    return returnUrl;
  }

  try {
    const parsedUrl = new URL(returnUrl);
    return `${parsedUrl.pathname}${parsedUrl.search}${parsedUrl.hash}`;
  } catch {
    return null;
  }
}

function getEffectiveRecordingStatus(
  backendStatus?: RecordingStatus,
  localStatus?: RecordingStatus | null,
) {
  if (!backendStatus) {
    return localStatus ?? "NOT_STARTED";
  }

  if (!localStatus || backendStatus === "AVAILABLE" || backendStatus === "FAILED") {
    return backendStatus;
  }

  return getRecordingStatusRank(localStatus) > getRecordingStatusRank(backendStatus)
    ? localStatus
    : backendStatus;
}

function getRecordingStatusRank(status: RecordingStatus) {
  switch (status) {
    case "FAILED":
      return 5;
    case "AVAILABLE":
      return 4;
    case "PROCESSING":
      return 3;
    case "RECORDING":
      return 2;
    default:
      return 1;
  }
}
