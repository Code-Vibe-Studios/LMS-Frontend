"use client";

import { useEffect, useMemo, useState } from "react";

function formatSeconds(input: number) {
  const safeValue = Math.max(input, 0);
  const hours = Math.floor(safeValue / 3600);
  const minutes = Math.floor((safeValue % 3600) / 60);
  const seconds = safeValue % 60;

  return [hours, minutes, seconds].map((value) => String(value).padStart(2, "0")).join(":");
}

export function AttemptTimer({
  remainingSeconds,
  expiresAt,
  onExpire,
}: {
  remainingSeconds?: number | null;
  expiresAt?: string | null;
  onExpire?: () => void;
}) {
  const [liveSeconds, setLiveSeconds] = useState<number>(() => remainingSeconds ?? 0);

  useEffect(() => {
    if (typeof remainingSeconds === "number" && Number.isFinite(remainingSeconds)) {
      setLiveSeconds(remainingSeconds);
      return;
    }

    if (!expiresAt) {
      setLiveSeconds(0);
      return;
    }

    const next = Math.max(Math.floor((new Date(expiresAt).getTime() - Date.now()) / 1000), 0);
    setLiveSeconds(next);
  }, [expiresAt, remainingSeconds]);

  useEffect(() => {
    if (liveSeconds <= 0) {
      onExpire?.();
      return;
    }

    const timer = window.setInterval(() => {
      setLiveSeconds((previous) => Math.max(previous - 1, 0));
    }, 1000);

    return () => window.clearInterval(timer);
  }, [liveSeconds, onExpire]);

  const toneClassName = useMemo(() => {
    if (liveSeconds <= 300) {
      return "border-danger-500/25 bg-danger-50 text-danger-500";
    }

    if (liveSeconds <= 900) {
      return "border-sand-200 bg-sand-50 text-ocean-600";
    }

    return "border-ocean-200 bg-ocean-50 text-ocean-600";
  }, [liveSeconds]);

  return (
    <div className={`rounded-full border px-4 py-2 text-sm font-semibold ${toneClassName}`}>
      Time left: {formatSeconds(liveSeconds)}
    </div>
  );
}
