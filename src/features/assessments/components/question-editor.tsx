"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useForm } from "react-hook-form";

import { FormField } from "@/components/forms/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { ObjectiveOptionsEditor } from "@/features/assessments/components/objective-options-editor";
import { questionEditorSchema } from "@/features/assessments/schemas/assessment-schemas";
import type { QuestionEditorValues, QuestionType } from "@/features/assessments/types/assessment";
import { createDraftOptionId, createDraftQuestionId } from "@/features/assessments/utils/assessment-format";

function createDefaultOptions(type: QuestionType) {
  if (type === "TRUE_FALSE") {
    return [
      { id: createDraftOptionId(), text: "True", isCorrect: true, orderIndex: 0 },
      { id: createDraftOptionId(), text: "False", isCorrect: false, orderIndex: 1 },
    ];
  }

  if (type === "SINGLE_CHOICE" || type === "MULTIPLE_CHOICE") {
    return [
      { id: createDraftOptionId(), text: "", isCorrect: type === "SINGLE_CHOICE", orderIndex: 0 },
      { id: createDraftOptionId(), text: "", isCorrect: false, orderIndex: 1 },
    ];
  }

  return [];
}

function createDefaultQuestion(): QuestionEditorValues {
  return {
    id: createDraftQuestionId(),
    questionText: "",
    type: "SINGLE_CHOICE",
    marks: 1,
    negativeMarks: 0,
    required: true,
    options: createDefaultOptions("SINGLE_CHOICE"),
    explanation: "",
    expectedAnswerGuidance: "",
  };
}

function isObjectiveType(type: QuestionType) {
  return type === "SINGLE_CHOICE" || type === "MULTIPLE_CHOICE" || type === "TRUE_FALSE";
}

export function QuestionEditor({
  open,
  initialValues,
  onClose,
  onSave,
}: {
  open: boolean;
  initialValues?: QuestionEditorValues | null;
  onClose: () => void;
  onSave: (values: QuestionEditorValues) => void;
}) {
  const form = useForm<QuestionEditorValues>({
    resolver: zodResolver(questionEditorSchema),
    mode: "onChange",
    defaultValues: createDefaultQuestion(),
  });
  const questionType = form.watch("type");

  useEffect(() => {
    if (!open) {
      return;
    }

    form.reset(initialValues ?? createDefaultQuestion());
  }, [form, initialValues, open]);

  useEffect(() => {
    if (!open) {
      return;
    }

    const currentOptions = form.getValues("options");

    if (questionType === "TRUE_FALSE") {
      form.setValue("options", createDefaultOptions("TRUE_FALSE"), { shouldDirty: true });
      return;
    }

    if ((questionType === "SINGLE_CHOICE" || questionType === "MULTIPLE_CHOICE") && currentOptions.length < 2) {
      form.setValue("options", createDefaultOptions(questionType), { shouldDirty: true });
      return;
    }

    if (!isObjectiveType(questionType) && currentOptions.length > 0) {
      form.setValue("options", [], { shouldDirty: true });
    }
  }, [form, open, questionType]);

  return (
    <Modal
      footer={
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            disabled={!form.formState.isValid}
            type="button"
            onClick={form.handleSubmit((values) => {
              onSave(values);
              onClose();
            })}
          >
            Save question
          </Button>
        </div>
      }
      open={open}
      size="lg"
      title={initialValues ? "Edit question" : "Add question"}
      onClose={onClose}
    >
      <div className="space-y-4">
        <FormField label="Question" required error={form.formState.errors.questionText?.message}>
          <Textarea placeholder="Enter the question prompt" {...form.register("questionText")} />
        </FormField>

        <div className="grid gap-4 md:grid-cols-4">
          <FormField label="Question type" required error={form.formState.errors.type?.message}>
            <Select {...form.register("type")}>
              <option value="SINGLE_CHOICE">Single choice</option>
              <option value="MULTIPLE_CHOICE">Multiple choice</option>
              <option value="TRUE_FALSE">True/False</option>
              <option value="SHORT_ANSWER">Short answer</option>
              <option value="LONG_ANSWER">Long answer</option>
            </Select>
          </FormField>
          <FormField label="Marks" required error={form.formState.errors.marks?.message}>
            <Input min={1} type="number" {...form.register("marks", { valueAsNumber: true })} />
          </FormField>
          <FormField label="Negative marks" error={form.formState.errors.negativeMarks?.message}>
            <Input min={0} type="number" {...form.register("negativeMarks", { valueAsNumber: true })} />
          </FormField>
          <FormField label="Required">
            <label className="flex h-12 items-center gap-3 rounded-2xl border border-ink-200 bg-white px-4 text-sm font-medium text-ink-700">
              <input className="size-4" type="checkbox" {...form.register("required")} />
              Students must answer this question
            </label>
          </FormField>
        </div>

        {isObjectiveType(questionType) ? (
          <ObjectiveOptionsEditor
            control={form.control}
            errors={form.formState.errors}
            register={form.register}
            setValue={form.setValue}
            type={questionType}
          />
        ) : (
          <FormField label="Expected answer guidance" error={form.formState.errors.expectedAnswerGuidance?.message}>
            <Textarea
              placeholder="Optional rubric or expected answer guidance for evaluators."
              {...form.register("expectedAnswerGuidance")}
            />
          </FormField>
        )}

        <FormField label="Explanation" error={form.formState.errors.explanation?.message}>
          <Textarea placeholder="Optional explanation or model answer." {...form.register("explanation")} />
        </FormField>
      </div>
    </Modal>
  );
}
