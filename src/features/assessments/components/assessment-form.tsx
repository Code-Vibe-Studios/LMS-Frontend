"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";

import { FormField } from "@/components/forms/form-field";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { InlineError } from "@/components/ui/inline-error";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { AssessmentPreviewModal } from "@/features/assessments/components/assessment-preview-modal";
import { QuestionBuilder } from "@/features/assessments/components/question-builder";
import { assessmentFormSchema } from "@/features/assessments/schemas/assessment-schemas";
import { useAssessmentBuilderStore } from "@/features/assessments/stores/assessment-builder-store";
import type { AssessmentFormValues } from "@/features/assessments/types/assessment";
import { createDefaultAssessmentFormValues } from "@/features/assessments/utils/assessment-form-values";

type Option = {
  value: string;
  label: string;
  description?: string | null;
  courseId?: string;
};

export function AssessmentForm({
  initialValues,
  courseOptions,
  batchOptions,
  immutableSectionsLocked = false,
  lifecycleMessage,
  isSubmitting,
  submitLabel,
  allowPublishNow = true,
  onSubmit,
}: {
  initialValues?: AssessmentFormValues;
  courseOptions: Option[];
  batchOptions: Option[];
  immutableSectionsLocked?: boolean;
  lifecycleMessage?: string | null;
  isSubmitting?: boolean;
  submitLabel: string;
  allowPublishNow?: boolean;
  onSubmit: (values: AssessmentFormValues, intent: "draft" | "publish") => Promise<void>;
}) {
  const persistedStep = useAssessmentBuilderStore((state) => state.step);
  const setPersistedStep = useAssessmentBuilderStore((state) => state.setStep);
  const setDraftTitle = useAssessmentBuilderStore((state) => state.setDraftTitle);
  const [step, setStep] = useState(persistedStep);
  const [previewOpen, setPreviewOpen] = useState(false);
  const form = useForm<AssessmentFormValues>({
    resolver: zodResolver(assessmentFormSchema),
    defaultValues: initialValues ?? createDefaultAssessmentFormValues(),
    mode: "onChange",
  });
  const selectedCourseId = form.watch("courseId");
  const questions = form.watch("questions");
  const totalMarks = form.watch("totalMarks");
  const title = form.watch("title");
  const questionMarksTotal = useMemo(
    () => questions.reduce((sum, question) => sum + Number(question.marks || 0), 0),
    [questions],
  );
  const filteredBatches = useMemo(
    () =>
      batchOptions.filter((batch) => {
        if (!selectedCourseId) {
          return true;
        }

        return batch.courseId === selectedCourseId || batch.value === form.getValues("batchId");
      }),
    [batchOptions, form, selectedCourseId],
  );

  useEffect(() => {
    if (!initialValues) {
      return;
    }

    form.reset(initialValues);
  }, [form, initialValues]);

  useEffect(() => {
    const batchId = form.getValues("batchId");

    if (!batchId) {
      return;
    }

    const batchExists = filteredBatches.some((batch) => batch.value === batchId);

    if (!batchExists) {
      form.setValue("batchId", "", { shouldDirty: true, shouldTouch: true });
    }
  }, [filteredBatches, form]);

  useEffect(() => {
    setPersistedStep(step);
  }, [setPersistedStep, step]);

  useEffect(() => {
    setDraftTitle(title.trim());
  }, [setDraftTitle, title]);

  const steps = useMemo(
    () => ["Basic information", "Schedule", "Attempt rules", "Question builder", "Review and save"],
    [],
  );

  const validateStep = async () => {
    if (step === 0) {
      return form.trigger(["title", "description", "instructions", "type", "courseId", "batchId"]);
    }

    if (step === 1) {
      return form.trigger(["startAt", "endAt", "durationMinutes", "allowLateSubmission"]);
    }

    if (step === 2) {
      return form.trigger(["maxAttempts", "shuffleQuestions", "shuffleOptions", "totalMarks", "passMarks", "resultPublishMode"]);
    }

    if (step === 3) {
      return form.trigger(["questions"]);
    }

    return true;
  };

  return (
    <Card className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-ocean-600">Assessment authoring</p>
        <h2 className="mt-3 font-display text-3xl text-ink-900">Configure the assessment</h2>
        <p className="mt-2 text-sm leading-6 text-ink-500">
          Set scheduling, attempt rules, evaluation visibility, and question structure in one place. Assigned users will be notified by email after publishing.
        </p>
      </div>

      {lifecycleMessage ? <InlineError message={lifecycleMessage} /> : null}

      {immutableSectionsLocked ? (
        <div className="rounded-[24px] border border-sand-200 bg-sand-50 px-5 py-4 text-sm leading-6 text-ocean-600">
          Published assessments keep details and question context visible, while scheduling and allocation fields remain locked by lifecycle rules.
        </div>
      ) : null}

      <form
        className="space-y-6"
        onSubmit={(event) => {
          event.preventDefault();
        }}
      >
        <div className="grid gap-2 md:grid-cols-5">
          {steps.map((label, index) => (
            <button
              className={`rounded-2xl border px-3 py-2 text-xs font-semibold uppercase tracking-[0.1em] ${
                index === step
                  ? "border-ocean-500 bg-ocean-100 text-ocean-600"
                  : index < step
                    ? "border-success-200 bg-success-50 text-success-500"
                    : "border-ink-100 bg-white/80 text-ink-500"
              }`}
              key={label}
              type="button"
              onClick={() => {
                if (index <= step) {
                  setStep(index);
                }
              }}
            >
              {index + 1}. {label}
            </button>
          ))}
        </div>

        {step === 0 ? (
          <>
        <div className="grid gap-4 md:grid-cols-2">
          <FormField label="Title" required error={form.formState.errors.title?.message}>
            <Input placeholder="Module 3 graded assessment" {...form.register("title")} />
          </FormField>
          <FormField label="Assessment type" required error={form.formState.errors.type?.message}>
            <Select {...form.register("type")} disabled={immutableSectionsLocked}>
              <option value="PRACTICE">Practice</option>
              <option value="QUIZ">Quiz</option>
              <option value="EXAM">Exam</option>
              <option value="GRADED">Graded</option>
            </Select>
          </FormField>
        </div>

        <FormField label="Description" error={form.formState.errors.description?.message}>
          <Textarea placeholder="Short overview for teachers and students." {...form.register("description")} />
        </FormField>

        <FormField label="Instructions" error={form.formState.errors.instructions?.message}>
          <Textarea placeholder="Explain attempt rules, calculator policy, or answer expectations." {...form.register("instructions")} />
        </FormField>

        <div className="grid gap-4 md:grid-cols-2">
          <FormField label="Course" required error={form.formState.errors.courseId?.message}>
            <Select {...form.register("courseId")} disabled={immutableSectionsLocked}>
              <option value="">Select a course</option>
              {courseOptions.map((course) => (
                <option key={course.value} value={course.value}>
                  {course.label}
                </option>
              ))}
            </Select>
          </FormField>
          <FormField label="Batch" required error={form.formState.errors.batchId?.message}>
            <Select {...form.register("batchId")} disabled={immutableSectionsLocked}>
              <option value="">Select a batch</option>
              {filteredBatches.map((batch) => (
                <option key={batch.value} value={batch.value}>
                  {batch.label}
                </option>
              ))}
            </Select>
          </FormField>
        </div>
          </>
        ) : null}

        {step === 1 ? (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <FormField label="Start time" required error={form.formState.errors.startAt?.message}>
            <Input type="datetime-local" {...form.register("startAt")} disabled={immutableSectionsLocked} />
          </FormField>
          <FormField label="End time" required error={form.formState.errors.endAt?.message}>
            <Input type="datetime-local" {...form.register("endAt")} disabled={immutableSectionsLocked} />
          </FormField>
          <FormField label="Duration (minutes)" required error={form.formState.errors.durationMinutes?.message}>
            <Input min={1} type="number" {...form.register("durationMinutes", { valueAsNumber: true })} disabled={immutableSectionsLocked} />
          </FormField>
          <FormField label="Max attempts" required error={form.formState.errors.maxAttempts?.message}>
            <Input min={1} type="number" {...form.register("maxAttempts", { valueAsNumber: true })} disabled={immutableSectionsLocked} />
          </FormField>
          </div>
        ) : null}

        {step === 2 ? (
          <>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <FormField label="Total marks" required error={form.formState.errors.totalMarks?.message}>
            <Input min={1} type="number" {...form.register("totalMarks", { valueAsNumber: true })} />
          </FormField>
          <FormField label="Pass marks" required error={form.formState.errors.passMarks?.message}>
            <Input min={0} type="number" {...form.register("passMarks", { valueAsNumber: true })} />
          </FormField>
          <FormField label="Late submission">
            <label className="flex h-12 items-center gap-3 rounded-2xl border border-ink-200 bg-white px-4 text-sm font-medium text-ink-700">
              <input className="size-4" type="checkbox" {...form.register("allowLateSubmission")} />
              Allow late submissions
            </label>
          </FormField>
          <FormField label="Shuffle questions">
            <label className="flex h-12 items-center gap-3 rounded-2xl border border-ink-200 bg-white px-4 text-sm font-medium text-ink-700">
              <input className="size-4" type="checkbox" {...form.register("shuffleQuestions")} />
              Shuffle question order
            </label>
          </FormField>
          <FormField label="Shuffle options">
            <label className="flex h-12 items-center gap-3 rounded-2xl border border-ink-200 bg-white px-4 text-sm font-medium text-ink-700">
              <input className="size-4" type="checkbox" {...form.register("shuffleOptions")} />
              Shuffle options order
            </label>
          </FormField>
        </div>

        <FormField label="Result publish mode" required error={form.formState.errors.resultPublishMode?.message}>
          <Select {...form.register("resultPublishMode")}>
            <option value="IMMEDIATE">Immediate</option>
            <option value="AFTER_EVALUATION">After evaluation</option>
            <option value="MANUAL_RELEASE">Manual release</option>
          </Select>
        </FormField>
          </>
        ) : null}

        {step === 3 ? (
          <div className="space-y-4">
            <div className="flex justify-end">
              <Button type="button" variant="outline" onClick={() => setPreviewOpen(true)}>
                Preview student view
              </Button>
            </div>
            <QuestionBuilder
              disabled={isSubmitting}
              immutable={immutableSectionsLocked}
              questions={questions}
              onChange={(nextQuestions) =>
                form.setValue("questions", nextQuestions, {
                  shouldDirty: true,
                  shouldTouch: true,
                  shouldValidate: true,
                })
              }
            />
          </div>
        ) : null}

        {step === 3 && questionMarksTotal !== totalMarks ? (
          <div className="rounded-[24px] border border-ocean-200 bg-ocean-50 px-5 py-4 text-sm leading-6 text-ocean-600">
            The question set currently totals {questionMarksTotal} marks while the assessment total is {totalMarks}. You can adjust either value before publishing.
          </div>
        ) : null}

        {step === 4 ? (
          <Card className="space-y-4 border-ink-100 bg-white/70">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-ocean-600">Email notification</p>
            <label className="flex items-center gap-3 text-sm font-medium text-ink-700">
              <input className="size-4" type="checkbox" {...form.register("notifyStudentsByEmail")} />
              Notify students by email when assessment is published
            </label>
            <FormField
              label="Custom email message"
              error={form.formState.errors.emailCustomMessage?.message}
            >
              <Textarea
                placeholder="Optional custom email message for students"
                {...form.register("emailCustomMessage")}
              />
            </FormField>
          </Card>
        ) : null}

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex gap-3">
            <Button
              disabled={isSubmitting || step === 0}
              type="button"
              variant="outline"
              onClick={() => setStep((previous) => Math.max(previous - 1, 0))}
            >
              Previous
            </Button>
            {step < steps.length - 1 ? (
              <Button
                disabled={isSubmitting}
                type="button"
                onClick={async () => {
                  const valid = await validateStep();

                  if (valid) {
                    setStep((previous) => Math.min(previous + 1, steps.length - 1));
                  }
                }}
              >
                Next
              </Button>
            ) : null}
          </div>

          <div className="flex gap-3">
            {step === steps.length - 1 ? (
              <>
                <Button
                  disabled={isSubmitting}
                  isLoading={isSubmitting}
                  size="lg"
                  type="button"
                  variant="outline"
                  onClick={form.handleSubmit(async (values) => {
                    await onSubmit(values, "draft");
                  })}
                >
                  {submitLabel}
                </Button>
                {allowPublishNow ? (
                  <Button
                    disabled={isSubmitting || !form.formState.isValid}
                    isLoading={isSubmitting}
                    size="lg"
                    type="button"
                    onClick={form.handleSubmit(async (values) => {
                      await onSubmit(values, "publish");
                    })}
                  >
                    Publish now
                  </Button>
                ) : null}
              </>
            ) : null}
          </div>
        </div>
      </form>

      <AssessmentPreviewModal open={previewOpen} values={form.getValues()} onClose={() => setPreviewOpen(false)} />
    </Card>
  );
}
