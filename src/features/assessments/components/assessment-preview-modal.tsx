"use client";

import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import type { AssessmentFormValues } from "@/features/assessments/types/assessment";
import { formatQuestionType } from "@/features/assessments/utils/assessment-format";

export function AssessmentPreviewModal({
  open,
  values,
  onClose,
}: {
  open: boolean;
  values: AssessmentFormValues;
  onClose: () => void;
}) {
  const [index, setIndex] = useState(0);
  const questions = values.questions;
  const question = questions[index];
  const totalRequired = useMemo(() => questions.filter((item) => item.required).length, [questions]);

  return (
    <Modal
      description="Student preview layout for this assessment draft"
      footer={
        <div className="flex justify-end">
          <Button type="button" variant="outline" onClick={onClose}>
            Close preview
          </Button>
        </div>
      }
      open={open}
      title="Assessment preview"
      onClose={onClose}
    >
      <div className="space-y-4">
        <div className="grid gap-4 md:grid-cols-4">
          <PreviewMetric label="Duration" value={`${values.durationMinutes} min`} />
          <PreviewMetric label="Total marks" value={String(values.totalMarks)} />
          <PreviewMetric label="Pass marks" value={String(values.passMarks)} />
          <PreviewMetric label="Required questions" value={String(totalRequired)} />
        </div>

        {!question ? (
          <div className="rounded-[24px] border border-ink-100 bg-white/75 p-5 text-sm text-ink-500">
            Add at least one question to preview the student experience.
          </div>
        ) : (
          <div className="space-y-4 rounded-[24px] border border-ink-100 bg-white/75 p-5">
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-full bg-ocean-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-ocean-600">
                Question {index + 1}
              </span>
              <span className="text-sm font-medium text-ink-500">{formatQuestionType(question.type)}</span>
              <span className="text-sm font-medium text-ink-500">{question.marks} marks</span>
              {question.required ? <span className="text-xs font-semibold uppercase tracking-[0.16em] text-danger-500">Required</span> : null}
            </div>

            <h3 className="text-xl font-semibold text-ink-900">{question.questionText}</h3>

            {question.options.length ? (
              <div className="space-y-3">
                {question.options.map((option) => (
                  <label
                    className="flex items-center gap-3 rounded-2xl border border-ink-100 bg-white px-4 py-3 text-sm text-ink-700"
                    key={option.id ?? option.orderIndex}
                  >
                    <input disabled type={question.type === "MULTIPLE_CHOICE" ? "checkbox" : "radio"} />
                    <span>{option.text || "Option text"}</span>
                  </label>
                ))}
              </div>
            ) : (
              <textarea
                className="min-h-24 w-full rounded-2xl border border-ink-100 bg-white px-4 py-3 text-sm text-ink-500"
                disabled
                placeholder="Student text response area"
              />
            )}

            <div className="flex items-center justify-between border-t border-ink-100 pt-3">
              <Button
                disabled={index === 0}
                type="button"
                variant="outline"
                onClick={() => setIndex((value) => Math.max(value - 1, 0))}
              >
                <ChevronLeft className="size-4" />
                Previous
              </Button>
              <p className="text-sm text-ink-500">
                {index + 1}/{questions.length}
              </p>
              <Button
                disabled={index === questions.length - 1}
                type="button"
                variant="outline"
                onClick={() => setIndex((value) => Math.min(value + 1, questions.length - 1))}
              >
                Next
                <ChevronRight className="size-4" />
              </Button>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}

function PreviewMetric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-ink-100 bg-white px-4 py-3">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ink-400">{label}</p>
      <p className="mt-2 text-sm font-semibold text-ink-800">{value}</p>
    </div>
  );
}
