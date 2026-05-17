"use client";

import { create } from "zustand";

type EvaluationQuestionDraft = {
  questionId: string;
  awardedMarks: number;
  feedback?: string;
};

type EvaluationDraftState = {
  attemptId: number | null;
  overallFeedback: string;
  questionEvaluations: EvaluationQuestionDraft[];
  startDraft: (attemptId: number) => void;
  setOverallFeedback: (value: string) => void;
  upsertQuestionEvaluation: (value: EvaluationQuestionDraft) => void;
  resetDraft: () => void;
};

export const useEvaluationDraftStore = create<EvaluationDraftState>()((set) => ({
  attemptId: null,
  overallFeedback: "",
  questionEvaluations: [],
  startDraft: (attemptId) =>
    set({
      attemptId,
      overallFeedback: "",
      questionEvaluations: [],
    }),
  setOverallFeedback: (overallFeedback) => set({ overallFeedback }),
  upsertQuestionEvaluation: (value) =>
    set((state) => {
      const existingIndex = state.questionEvaluations.findIndex(
        (item) => item.questionId === value.questionId,
      );

      if (existingIndex === -1) {
        return {
          questionEvaluations: [...state.questionEvaluations, value],
        };
      }

      const questionEvaluations = [...state.questionEvaluations];
      questionEvaluations[existingIndex] = value;

      return { questionEvaluations };
    }),
  resetDraft: () =>
    set({
      attemptId: null,
      overallFeedback: "",
      questionEvaluations: [],
    }),
}));
