"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, RefreshCcw } from "lucide-react";
import { startTransition } from "react";
import { useRouter } from "next/navigation";

import { JitsiSessionEmbed } from "@/features/live-classes/components/jitsi-session-embed";
import { LiveClassStatusBadge } from "@/features/live-classes/components/live-class-status-badge";
import { RecordingLifecyclePanel } from "@/features/live-classes/components/recording-lifecycle-panel";
import { RecordingStatusBadge } from "@/features/live-classes/components/recording-status-badge";
import {
  useLiveClass,
  useLiveClassMeeting,
  useStudentJoinLiveClass,
  useStudentLeaveLiveClass,
} from "@/features/live-classes/hooks/use-live-classes";
import { formatLiveClassWindow } from "@/features/live-classes/utils/live-class-format";
import { useStudentAssignmentsQuery } from "@/features/content/hooks/use-content-selectors";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { InlineError } from "@/components/ui/inline-error";
import { PageHeader } from "@/components/ui/page-header";
import { getApiErrorMessage } from "@/lib/api/axios";
import { APP_ROUTES } from "@/lib/constants/routes";

export function StudentLiveClassSessionPage({ sessionId }: { sessionId: string }) {
  const router = useRouter();
  const assignmentsQuery = useStudentAssignmentsQuery();
  const joinedRef = useRef(false);
  const leftRef = useRef(false);
  const [pollingInterval, setPollingInterval] = useState<number | false>(15_000);
  const liveClassQuery = useLiveClass("student", sessionId, {
    refetchInterval: pollingInterval,
  });
  const liveClass = liveClassQuery.data;
  const isAssignedToBatch = useMemo(() => {
    if (!liveClass) {
      return false;
    }

    return (assignmentsQuery.data?.batches ?? []).some((batch) => batch.id === liveClass.batch.id);
  }, [assignmentsQuery.data?.batches, liveClass]);
  const meetingQuery = useLiveClassMeeting(
    "student",
    sessionId,
    {
      enabled: Boolean(liveClass && isAssignedToBatch && liveClass.status === "LIVE"),
      refetchInterval: liveClass?.status === "LIVE" ? 15_000 : false,
    },
  );
  const joinMutation = useStudentJoinLiveClass();
  const leaveMutation = useStudentLeaveLiveClass();
  const meetingRoomName = meetingQuery.data?.roomName.trim() ?? "";
  const liveClassRoomName = liveClass?.roomName.trim() ?? "";
  const meetingRoomMismatch = Boolean(meetingRoomName && liveClassRoomName && meetingRoomName !== liveClassRoomName);
  const canEnterMeeting = Boolean(meetingQuery.data?.canJoin && meetingRoomName && !meetingRoomMismatch);
  const meetingPayloadError = meetingQuery.data
    ? !meetingRoomName
      ? "The backend meeting payload did not include a room name for this live class."
      : meetingRoomMismatch
        ? "The backend meeting room does not match the live class room name. We’ll keep checking for the corrected classroom."
        : null
    : null;
  const returnPath = toLmsPath(meetingQuery.data?.returnUrl) ?? APP_ROUTES.studentLiveClasses;

  useEffect(() => {
    if (!liveClass) {
      return;
    }

    const nextInterval =
      liveClass.status === "SCHEDULED" || liveClass.status === "LIVE"
        ? 15_000
        : liveClass.recordingStatus === "PROCESSING"
          ? 20_000
          : false;

    setPollingInterval((current) => (current === nextInterval ? current : nextInterval));
  }, [liveClass]);

  async function markLeaveAndExit() {
    if (!joinedRef.current || leftRef.current) {
      startTransition(() => {
        router.push(returnPath);
      });
      return;
    }

    leftRef.current = true;
    await leaveMutation.mutateAsync(sessionId);
    startTransition(() => {
      router.push(returnPath);
    });
  }

  if (liveClassQuery.isLoading && !liveClass) {
    return <div className="h-[720px] animate-pulse rounded-[32px] bg-ink-50" />;
  }

  if (liveClassQuery.isError || !liveClass) {
    return (
      <Card className="space-y-4">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-ocean-600">Student live class</p>
        <h1 className="font-display text-4xl text-ink-900">Session unavailable</h1>
        <InlineError message={getApiErrorMessage(liveClassQuery.error, "We couldn't load this live class right now.")} />
        <Link href={APP_ROUTES.studentLiveClasses}>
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
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-ocean-600">Student live class</p>
        <h1 className="font-display text-4xl text-ink-900">Access denied</h1>
        <InlineError message="You are not assigned to the batch for this live class." />
        <Link href={APP_ROUTES.studentLiveClasses}>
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
          <Link href={APP_ROUTES.studentLiveClasses}>
            <Button type="button" variant="outline">
              <ArrowLeft className="size-4" />
              Back to live classes
            </Button>
          </Link>
        }
        description="Students can join only after the teacher starts the session for their assigned batch."
        eyebrow="Student workspace"
        title={liveClass.title}
      />

      {meetingQuery.isError && liveClass.status === "LIVE" ? (
        <InlineError message={getApiErrorMessage(meetingQuery.error, "Unable to prepare secure access for this live class.")} />
      ) : null}

      {meetingPayloadError && liveClass.status === "LIVE" ? <InlineError message={meetingPayloadError} /> : null}

      <RecordingLifecyclePanel
        liveClass={liveClass}
        availableHref={liveClass.recordingStatus === "AVAILABLE" ? APP_ROUTES.studentRecordings : undefined}
        availableLabel="Open recordings library"
        onRefresh={() => liveClassQuery.refetch()}
      />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.35fr)_420px]">
        <div className="space-y-6">
          {liveClass.status === "LIVE" && meetingQuery.data && canEnterMeeting ? (
            <JitsiSessionEmbed
              autoRecordingEnabled={false}
              meeting={meetingQuery.data}
              mode="student"
              recordingStatus={meetingQuery.data.recordingStatus ?? liveClass.recordingStatus}
              returnTo={returnPath}
              onJoined={() => {
                if (!joinedRef.current) {
                  joinedRef.current = true;
                  leftRef.current = false;
                  joinMutation.mutate(sessionId);
                }
              }}
              onLeft={() => {
                void markLeaveAndExit();
              }}
              onMeetingClosed={() => {
                void markLeaveAndExit();
              }}
            />
          ) : (
            <Card className="space-y-4">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-ocean-600">Waiting room</p>
              <h3 className="text-2xl font-semibold text-ink-900">
                {liveClass.status === "SCHEDULED"
                  ? "The teacher has not started the session yet"
                  : liveClass.status === "LIVE" && !canEnterMeeting
                    ? "The teacher is opening the classroom"
                  : liveClass.status === "COMPLETED"
                    ? "This session has ended"
                    : liveClass.status === "CANCELLED"
                      ? "This session was cancelled"
                      : "This session is not available right now"}
              </h3>
              <p className="text-sm leading-6 text-ink-500">
                {liveClass.status === "SCHEDULED"
                  ? "This page checks every 15 seconds for the session to go live. Stay here and we'll let you in as soon as the teacher starts."
                  : liveClass.status === "LIVE" && !canEnterMeeting
                    ? "The session is marked live, but the meeting room is not ready for students yet. We’ll keep checking and open it here as soon as the teacher is fully inside."
                  : liveClass.status === "COMPLETED"
                    ? liveClass.autoRecordEnabled
                      ? "The teacher has already ended this class. If a recording becomes available later, it will appear in your recordings library."
                      : "The teacher has already ended this class. Recording was not enabled for this session."
                    : liveClass.status === "CANCELLED"
                      ? "Your institute cancelled this live class before it started."
                      : "The session is not currently available for student access."}
              </p>
              {liveClass.status === "SCHEDULED" || (liveClass.status === "LIVE" && !canEnterMeeting) ? (
                <Button
                  type="button"
                  variant="outline"
                  onClick={async () => {
                    await Promise.all([liveClassQuery.refetch(), meetingQuery.refetch()]);
                  }}
                >
                  <RefreshCcw className="size-4" />
                  Check again now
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
              <MetadataItem label="Teacher" value={liveClass.teacher.fullName} />
              <MetadataItem label="Schedule" value={formatLiveClassWindow(liveClass.scheduledStartAt, liveClass.scheduledEndAt)} />
            </div>
          </Card>

          <Card className="space-y-4">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-ocean-600">Before you join</p>
            <p className="text-sm leading-7 text-ink-500">{liveClass.description}</p>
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
