"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { AlertTriangle, RefreshCcw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

const milestones = [10, 25, 50, 75, 100];

export function VideoPlayer({
  title,
  src,
  initialProgress = 0,
  onProgress,
  onRefreshAccessUrl,
}: {
  title: string;
  src: string;
  initialProgress?: number | null;
  onProgress: (payload: { progressPercent: number; positionSeconds: number; completed: boolean }) => void;
  onRefreshAccessUrl: () => Promise<unknown> | void;
}) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const sentMilestonesRef = useRef<Set<number>>(new Set());
  const lastHeartbeatRef = useRef(0);
  const hasRetriedRef = useRef(false);
  const [playerError, setPlayerError] = useState<string | null>(null);

  useEffect(() => {
    const sentMilestones = new Set<number>();

    for (const milestone of milestones) {
      if ((initialProgress ?? 0) >= milestone) {
        sentMilestones.add(milestone);
      }
    }

    sentMilestonesRef.current = sentMilestones;
    lastHeartbeatRef.current = 0;
    hasRetriedRef.current = false;
    setPlayerError(null);
  }, [initialProgress, src]);

  const emitProgress = useEffectEvent((progressPercent: number, positionSeconds: number, completed: boolean) => {
    onProgress({
      progressPercent: Math.min(100, Math.max(0, Math.round(progressPercent))),
      positionSeconds,
      completed,
    });
  });

  const handleTimeUpdate = useEffectEvent(() => {
    const video = videoRef.current;

    if (!video || !Number.isFinite(video.duration) || video.duration <= 0) {
      return;
    }

    const progressPercent = (video.currentTime / video.duration) * 100;
    const roundedPosition = Math.round(video.currentTime);

    for (const milestone of milestones) {
      if (progressPercent >= milestone && !sentMilestonesRef.current.has(milestone)) {
        sentMilestonesRef.current.add(milestone);
        emitProgress(milestone, roundedPosition, milestone >= 100);
      }
    }

    if (roundedPosition - lastHeartbeatRef.current >= 15) {
      lastHeartbeatRef.current = roundedPosition;
      emitProgress(progressPercent, roundedPosition, progressPercent >= 100);
    }
  });

  const handleEnded = useEffectEvent(() => {
    const video = videoRef.current;
    emitProgress(100, Math.round(video?.duration ?? 0), true);
  });

  const handleError = useEffectEvent(async () => {
    if (!hasRetriedRef.current) {
      hasRetriedRef.current = true;
      setPlayerError("Secure playback access may have expired. Refreshing access.");

      try {
        await onRefreshAccessUrl();
        setPlayerError(null);
      } catch {
        setPlayerError("We couldn't refresh video access automatically. Try again.");
      }

      return;
    }

    setPlayerError("The video could not be loaded with the current secure access.");
  });

  useEffect(() => {
    const video = videoRef.current;

    if (!video) {
      return;
    }

    const onTimeUpdate = () => handleTimeUpdate();
    const onEnded = () => handleEnded();
    const onError = () => void handleError();

    video.addEventListener("timeupdate", onTimeUpdate);
    video.addEventListener("ended", onEnded);
    video.addEventListener("error", onError);

    return () => {
      video.removeEventListener("timeupdate", onTimeUpdate);
      video.removeEventListener("ended", onEnded);
      video.removeEventListener("error", onError);
    };
  }, [handleEnded, handleError, handleTimeUpdate, src]);

  return (
    <Card className="space-y-4">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-ocean-600">Secure video player</p>
        <h3 className="mt-2 text-2xl font-semibold text-ink-900">{title}</h3>
      </div>

      <div className="overflow-hidden rounded-[28px] border border-ink-100 bg-ink-900">
        <video
          className="aspect-video w-full"
          controls
          controlsList="nodownload"
          disablePictureInPicture
          disableRemotePlayback
          preload="metadata"
          ref={videoRef}
          src={src}
          onContextMenu={(event) => event.preventDefault()}
        />
      </div>

      {playerError ? (
        <div className="flex flex-col gap-3 rounded-[24px] border border-danger-500/15 bg-danger-50 px-4 py-4 text-sm text-danger-500 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2">
            <AlertTriangle className="mt-0.5 size-4 shrink-0" />
            <span>{playerError}</span>
          </div>
          <Button type="button" variant="outline" onClick={() => void onRefreshAccessUrl()}>
            <RefreshCcw className="size-4" />
            Refresh secure access
          </Button>
        </div>
      ) : null}
    </Card>
  );
}
