"use client";

import Link from "next/link";
import { ArrowLeft, LoaderCircle } from "lucide-react";

import { RecordingStatusBadge } from "@/features/live-classes/components/recording-status-badge";
import { SecureVideoPlayer } from "@/features/live-classes/components/secure-video-player";
import { usePlaybackUrl, useRecording } from "@/features/live-classes/hooks/use-live-classes";
import { formatDurationSeconds } from "@/features/live-classes/utils/live-class-format";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { InlineError } from "@/components/ui/inline-error";
import { PageHeader } from "@/components/ui/page-header";
import { getApiErrorMessage } from "@/lib/api/axios";
import { APP_ROUTES } from "@/lib/constants/routes";
import { useAuthStore } from "@/store/auth-store";
import { formatDateTime } from "@/lib/utils/format";

export function StudentRecordingDetailPage({ recordingId }: { recordingId: string }) {
  const user = useAuthStore((state) => state.user);
  const recordingQuery = useRecording(recordingId);
  const recording = recordingQuery.data;
  const playbackUrlQuery = usePlaybackUrl(recordingId, Boolean(recording?.playbackReady && recording?.visibleToStudents));
  const canRequestPlayback = Boolean(recording?.playbackReady && recording?.visibleToStudents);
  const isPreparingPlayback =
    canRequestPlayback && !playbackUrlQuery.data?.playbackUrl && (playbackUrlQuery.isLoading || playbackUrlQuery.isFetching);
  const watermarkText = [user?.fullName, user?.email].filter(Boolean).join(" • ");

  if (recordingQuery.isLoading && !recording) {
    return <div className="h-[720px] animate-pulse rounded-[32px] bg-ink-50" />;
  }

  if (recordingQuery.isError || !recording) {
    return (
      <Card className="space-y-4">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-ocean-600">Recording</p>
        <h1 className="font-display text-4xl text-ink-900">Recording unavailable</h1>
        <InlineError message={getApiErrorMessage(recordingQuery.error, "We couldn't load this recording right now.")} />
        <Link href={APP_ROUTES.studentRecordings}>
          <Button type="button" variant="outline">
            <ArrowLeft className="size-4" />
            Back to recordings
          </Button>
        </Link>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        action={
          <Link href={APP_ROUTES.studentRecordings}>
            <Button type="button" variant="outline">
              <ArrowLeft className="size-4" />
              Back to recordings
            </Button>
          </Link>
        }
        description="Recordings stream through secure, time-limited playback access with download controls disabled."
        eyebrow="Student workspace"
        title={recording.sessionTitle}
      />

      {playbackUrlQuery.isError ? (
        <InlineError message={getApiErrorMessage(playbackUrlQuery.error, "Unable to prepare fresh playback access right now.")} />
      ) : null}

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.35fr)_420px]">
        <div className="space-y-6">
          {recording.playbackReady && recording.visibleToStudents && playbackUrlQuery.data?.playbackUrl ? (
            <SecureVideoPlayer
              expiresAt={playbackUrlQuery.data.expiresAt}
              onRefreshAccessUrl={async () => {
                const result = await playbackUrlQuery.refetch();

                if (result.isError) {
                  throw result.error;
                }

                if (!result.data?.playbackUrl) {
                  throw new Error("Unable to refresh secure playback URL.");
                }

                return {
                  url: result.data.playbackUrl,
                  expiresAt: result.data.expiresAt ?? null,
                };
              }}
              src={playbackUrlQuery.data.playbackUrl}
              title={recording.sessionTitle}
              watermarkText={watermarkText || null}
            />
          ) : isPreparingPlayback ? (
            <Card className="space-y-4">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-ocean-600">Playback status</p>
              <div className="flex items-start gap-3">
                <LoaderCircle className="mt-1 size-5 shrink-0 animate-spin text-ocean-600" />
                <div>
                  <h3 className="text-2xl font-semibold text-ink-900">Preparing secure playback</h3>
                  <p className="mt-2 text-sm leading-6 text-ink-500">
                    Loading a fresh signed playback URL. The recording will start only after secure access is ready.
                  </p>
                </div>
              </div>
            </Card>
          ) : (
            <Card className="space-y-4">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-ocean-600">Playback status</p>
              <h3 className="text-2xl font-semibold text-ink-900">
                {playbackUrlQuery.isError
                  ? "Playback access unavailable"
                  : recording.status === "FAILED"
                  ? "Recording unavailable"
                  : !recording.visibleToStudents
                    ? "Recording is not visible to students"
                    : "Recording is still processing"}
              </h3>
              <p className="text-sm leading-6 text-ink-500">
                {playbackUrlQuery.isError
                  ? "Your secure playback URL could not be prepared. Refresh playback access and try again."
                  : recording.status === "FAILED"
                  ? "This recording could not be finalized for playback."
                  : !recording.visibleToStudents
                    ? "Your institute has not released this recording to students."
                    : "Your institute is still finalizing the session capture. Check back in a little while."}
              </p>
            </Card>
          )}
        </div>

        <div className="space-y-6">
          <Card className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <RecordingStatusBadge status={recording.status} />
            </div>
            <div className="grid gap-4 text-sm text-ink-500 sm:grid-cols-2">
              <MetadataItem label="Batch" value={recording.batchName} />
              <MetadataItem label="Course" value={recording.courseTitle} />
              <MetadataItem label="File" value={recording.originalFileName} />
              <MetadataItem label="Format" value={recording.mimeType} />
              <MetadataItem label="Duration" value={formatDurationSeconds(recording.durationSeconds)} />
              <MetadataItem label="Recorded at" value={formatDateTime(recording.recordingStartedAt ?? recording.createdAt)} />
              <MetadataItem label="Playback" value={recording.playbackReady ? "Ready" : "Not ready"} />
              <MetadataItem label="Download" value={playbackUrlQuery.data?.canDownload ? "Allowed" : "Disabled"} />
            </div>
          </Card>

          <Card className="space-y-4">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-ocean-600">Playback notes</p>
            <p className="text-sm leading-7 text-ink-500">
              Playback access is temporary and tied to your assigned batch. Download controls are intentionally disabled in the student player.
            </p>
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
