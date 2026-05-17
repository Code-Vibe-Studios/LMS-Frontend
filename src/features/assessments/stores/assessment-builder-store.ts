"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

type AssessmentBuilderState = {
  step: number;
  draftTitle: string;
  setStep: (step: number) => void;
  setDraftTitle: (title: string) => void;
  reset: () => void;
};

export const useAssessmentBuilderStore = create<AssessmentBuilderState>()(
  persist(
    (set) => ({
      step: 0,
      draftTitle: "",
      setStep: (step) => set({ step }),
      setDraftTitle: (draftTitle) => set({ draftTitle }),
      reset: () => set({ step: 0, draftTitle: "" }),
    }),
    {
      name: "assessment-builder-ui",
      partialize: (state) => ({
        step: state.step,
        draftTitle: state.draftTitle,
      }),
    },
  ),
);
