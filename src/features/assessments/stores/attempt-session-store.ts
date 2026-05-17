"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

type AttemptSessionState = {
  assessmentId: number | null;
  attemptId: number | null;
  currentQuestionIndex: number;
  offline: boolean;
  setSession: (input: { assessmentId: number; attemptId: number }) => void;
  setCurrentQuestionIndex: (index: number) => void;
  setOffline: (offline: boolean) => void;
  clearSession: () => void;
};

export const useAttemptSessionStore = create<AttemptSessionState>()(
  persist(
    (set) => ({
      assessmentId: null,
      attemptId: null,
      currentQuestionIndex: 0,
      offline: false,
      setSession: ({ assessmentId, attemptId }) =>
        set({
          assessmentId,
          attemptId,
        }),
      setCurrentQuestionIndex: (currentQuestionIndex) => set({ currentQuestionIndex }),
      setOffline: (offline) => set({ offline }),
      clearSession: () =>
        set({
          assessmentId: null,
          attemptId: null,
          currentQuestionIndex: 0,
          offline: false,
        }),
    }),
    {
      name: "assessment-attempt-session",
      partialize: (state) => ({
        assessmentId: state.assessmentId,
        attemptId: state.attemptId,
        currentQuestionIndex: state.currentQuestionIndex,
        offline: state.offline,
      }),
    },
  ),
);
