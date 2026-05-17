"use client";

import type { AssessmentAttemptQuestion, AssessmentQuestion } from "@/features/assessments/types/assessment";

type NavigatorQuestion = AssessmentQuestion | AssessmentAttemptQuestion;

function hasSavedResponse(question: NavigatorQuestion) {
  if ("response" in question && question.response) {
    const response = question.response;
    return Boolean(
      response.textAnswer?.trim() ||
        response.selectedOptionIds?.length ||
        typeof response.booleanAnswer === "boolean",
    );
  }

  return false;
}

function isMarkedForReview(question: NavigatorQuestion) {
  if ("response" in question && question.response) {
    return Boolean(question.response.markedForReview);
  }

  return false;
}

export function QuestionNavigator({
  questions,
  currentIndex,
  onSelect,
}: {
  questions: NavigatorQuestion[];
  currentIndex: number;
  onSelect: (index: number) => void;
}) {
  return (
    <div className="rounded-[28px] border border-white/60 bg-white/70 p-5">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-ocean-600">Question navigator</p>
      <div className="mt-4 grid grid-cols-5 gap-2">
        {questions.map((question, index) => (
          <button
            className={`rounded-2xl border px-3 py-3 text-sm font-semibold transition ${
              index === currentIndex
                ? "border-ocean-500 bg-ocean-100 text-ocean-600"
                : isMarkedForReview(question)
                  ? "border-sand-200 bg-sand-50 text-ocean-600"
                : hasSavedResponse(question)
                  ? "border-success-200 bg-success-50 text-success-500"
                  : "border-ink-200 bg-white text-ink-600 hover:border-ocean-200 hover:text-ocean-600"
            }`}
            key={question.id}
            type="button"
            onClick={() => onSelect(index)}
          >
            {index + 1}
          </button>
        ))}
      </div>
    </div>
  );
}
