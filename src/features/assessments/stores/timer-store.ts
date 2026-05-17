"use client";

import { create } from "zustand";

type TimerState = {
  expiresAt: string | null;
  remainingSeconds: number | null;
  syncedAt: string | null;
  setTimer: (input: { expiresAt?: string | null; remainingSeconds?: number | null }) => void;
  clearTimer: () => void;
};

export const useAttemptTimerStore = create<TimerState>()((set) => ({
  expiresAt: null,
  remainingSeconds: null,
  syncedAt: null,
  setTimer: ({ expiresAt, remainingSeconds }) =>
    set({
      expiresAt: expiresAt ?? null,
      remainingSeconds: typeof remainingSeconds === "number" ? remainingSeconds : null,
      syncedAt: new Date().toISOString(),
    }),
  clearTimer: () =>
    set({
      expiresAt: null,
      remainingSeconds: null,
      syncedAt: null,
    }),
}));
