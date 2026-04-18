"use client";

import { ArrowDown, ArrowUp, FilePenLine, Plus, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { QuestionEditor } from "@/features/assessments/components/question-editor";
import type { QuestionEditorValues } from "@/features/assessments/types/assessment";
import { formatQuestionType } from "@/features/assessments/utils/assessment-format";

function normalizeQuestions(questions: QuestionEditorValues[]) {
  return questions.map((question, index) => ({
    ...question,
    orderIndex: index,
    options: question.options.map((option, optionIndex) => ({
      ...option,
      orderIndex: optionIndex,
    })),
  }));
}

function getObjectiveSummary(question: QuestionEditorValues) {
  if (!question.options.length) {
    return "No options configured yet";
  }

  const correctCount = question.options.filter((option) => option.isCorrect).length;

  return `${question.options.length} options • ${correctCount} marked correct`;
}

export function QuestionBuilder({
  questions,
  disabled = false,
  immutable = false,
  onChange,
}: {
  questions: QuestionEditorValues[];
  disabled?: boolean;
  immutable?: boolean;
  onChange: (questions: QuestionEditorValues[]) => void;
}) {
  const [editorState, setEditorState] = useState<number | "new" | null>(null);
  const totalMarks = useMemo(() => questions.reduce((sum, question) => sum + question.marks, 0), [questions]);

  const handleSaveQuestion = (question: QuestionEditorValues) => {
    if (editorState === "new") {
      onChange(
        normalizeQuestions([
          ...questions,
          {
            ...question,
            id: question.id ?? `question_${Date.now()}`,
            explanation: question.explanation ?? undefined,
            expectedAnswerGuidance: question.expectedAnswerGuidance ?? undefined,
          },
        ]),
      );
      return;
    }

    onChange(
      normalizeQuestions(
        questions.map((item, index) =>
          index === editorState
            ? {
                ...item,
                ...question,
                explanation: question.explanation ?? undefined,
                expectedAnswerGuidance: question.expectedAnswerGuidance ?? undefined,
              }
            : item,
        ),
      ),
    );
  };

  return (
    <Card className="space-y-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-ocean-600">Question builder</p>
          <h3 className="mt-2 text-2xl font-semibold text-ink-900">Assessment questions</h3>
          <p className="mt-2 text-sm leading-6 text-ink-500">
            Build objective and subjective questions, assign marks, and keep the total aligned with the assessment structure.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="rounded-full border border-ink-100 bg-white/80 px-4 py-2 text-sm font-medium text-ink-600">
            {questions.length} questions • {totalMarks} marks
          </div>
          <Button disabled={disabled || immutable} type="button" onClick={() => setEditorState("new")}>
            <Plus className="size-4" />
            Add question
          </Button>
        </div>
      </div>

      {!questions.length ? (
        <EmptyState
          description="Draft assessments can be saved without questions, but at least one valid question is needed before publishing."
          title="No questions added yet"
        />
      ) : (
        <div className="space-y-4">
          {questions.map((question, index) => (
            <div className="rounded-[24px] border border-ink-100 bg-white/75 p-5" key={question.id}>
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="rounded-full bg-ocean-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-ocean-600">
                      Q{index + 1}
                    </span>
                    <span className="text-sm font-medium text-ink-500">{formatQuestionType(question.type)}</span>
                    <span className="text-sm font-medium text-ink-500">{question.marks} marks</span>
                    {question.required ? (
                      <span className="text-xs font-semibold uppercase tracking-[0.16em] text-danger-500">Required</span>
                    ) : null}
                  </div>
                  <h4 className="text-lg font-semibold text-ink-900">{question.questionText}</h4>
                  <p className="text-sm text-ink-500">
                    {question.options.length
                      ? getObjectiveSummary(question)
                      : question.expectedAnswerGuidance || "Manual review response"}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Button
                    disabled={disabled || immutable || index === 0}
                    size="sm"
                    type="button"
                    variant="ghost"
                    onClick={() => {
                      const nextQuestions = [...questions];
                      [nextQuestions[index - 1], nextQuestions[index]] = [nextQuestions[index], nextQuestions[index - 1]];
                      onChange(normalizeQuestions(nextQuestions));
                    }}
                  >
                    <ArrowUp className="size-4" />
                    Up
                  </Button>
                  <Button
                    disabled={disabled || immutable || index === questions.length - 1}
                    size="sm"
                    type="button"
                    variant="ghost"
                    onClick={() => {
                      const nextQuestions = [...questions];
                      [nextQuestions[index + 1], nextQuestions[index]] = [nextQuestions[index], nextQuestions[index + 1]];
                      onChange(normalizeQuestions(nextQuestions));
                    }}
                  >
                    <ArrowDown className="size-4" />
                    Down
                  </Button>
                  <Button disabled={disabled || immutable} size="sm" type="button" variant="outline" onClick={() => setEditorState(index)}>
                    <FilePenLine className="size-4" />
                    Edit
                  </Button>
                  <Button
                    disabled={disabled || immutable}
                    size="sm"
                    type="button"
                    variant="ghost"
                    onClick={() => onChange(normalizeQuestions(questions.filter((_, questionIndex) => questionIndex !== index)))}
                  >
                    <Trash2 className="size-4" />
                    Delete
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <QuestionEditor
        initialValues={typeof editorState === "number" ? questions[editorState] : null}
        open={editorState !== null}
        onClose={() => setEditorState(null)}
        onSave={handleSaveQuestion}
      />
    </Card>
  );
}
