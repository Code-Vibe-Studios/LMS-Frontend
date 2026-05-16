"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { AlertTriangle, RefreshCcw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export function SecureVideoPlayer({
  title,
  src,
  watermarkText,
  onRefreshAccessUrl,
}: {
  title: string;
  src: string;
  watermarkText?: string | null;
  onRefreshAccessUrl?: () => Promise<unknown> | void;
}) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const hasRetriedRef = useRef(false);
  const [playerError, setPlayerError] = useState<string | null>(null);

  useEffect(() => {
    hasRetriedRef.current = false;
    setPlayerError(null);
  }, [src]);

  const refreshAccessUrl = useEffectEvent(async () => {
    if (!onRefreshAccessUrl) {
      setPlayerError("Secure playback could not be loaded.");
      return false;
    }

    try {
      await onRefreshAccessUrl();
      setPlayerError(null);
      return true;
    } catch {
      setPlayerError("We couldn't refresh this recording automatically.");
      return false;
    }
  });

  const handleError = useEffectEvent(async () => {
    if (!onRefreshAccessUrl) {
      setPlayerError("Secure playback could not be loaded.");
      return;
    }

    if (!hasRetriedRef.current) {
      hasRetriedRef.current = true;
      setPlayerError("Playback URL may have expired. Refreshing secure access.");
      await refreshAccessUrl();

      return;
    }

    setPlayerError("Secure playback could not be loaded.");
  });

  useEffect(() => {
    const video = videoRef.current;

    if (!video) {
      return;
    }

    const onError = () => void handleError();
    video.addEventListener("error", onError);

    return () => {
      video.removeEventListener("error", onError);
    };
  }, [handleError, src]);

  return (
    <Card className="space-y-4">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-ocean-600">Secure playback</p>
        <h3 className="mt-2 text-2xl font-semibold text-ink-900">{title}</h3>
      </div>

      <div className="relative overflow-hidden rounded-[28px] border border-ink-100 bg-black" onContextMenu={(event) => event.preventDefault()}>
        <video
          ref={videoRef}
          controls
          controlsList="nodownload"
          disablePictureInPicture
          disableRemotePlayback
          className="aspect-video w-full rounded-[28px] bg-black"
          src={src}
        />
        {watermarkText ? (
          <>
            <div className="pointer-events-none absolute left-4 top-4 rounded-full bg-black/45 px-3 py-1 text-xs font-semibold tracking-[0.14em] text-white/85">
              {watermarkText}
            </div>
            <div className="pointer-events-none absolute bottom-4 right-4 rounded-full bg-black/45 px-3 py-1 text-xs font-semibold tracking-[0.14em] text-white/85">
              {watermarkText}
            </div>
          </>
        ) : null}
      </div>

      {playerError ? (
        <div className="flex flex-col gap-3 rounded-[24px] border border-danger-500/15 bg-danger-50 px-4 py-4 text-sm text-danger-500 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2">
            <AlertTriangle className="mt-0.5 size-4 shrink-0" />
            <span>{playerError}</span>
          </div>
          {onRefreshAccessUrl ? (
            <Button type="button" variant="outline" onClick={() => void refreshAccessUrl()}>
              <RefreshCcw className="size-4" />
              Refresh playback
            </Button>
          ) : null}
        </div>
      ) : null}
    </Card>
  );
}
