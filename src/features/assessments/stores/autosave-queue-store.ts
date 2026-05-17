"use client";

import { create } from "zustand";

type AutosaveQueueState = {
  pendingQuestionIds: string[];
  enqueue: (questionId: string) => void;
  dequeue: (questionId: string) => void;
  clear: () => void;
};

export const useAutosaveQueueStore = create<AutosaveQueueState>()((set, get) => ({
  pendingQuestionIds: [],
  enqueue: (questionId) => {
    const current = get().pendingQuestionIds;

    if (current.includes(questionId)) {
      return;
    }

    set({ pendingQuestionIds: [...current, questionId] });
  },
  dequeue: (questionId) =>
    set((state) => ({
      pendingQuestionIds: state.pendingQuestionIds.filter((id) => id !== questionId),
    })),
  clear: () => set({ pendingQuestionIds: [] }),
}));
