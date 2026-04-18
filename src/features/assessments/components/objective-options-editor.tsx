"use client";

import { Trash2 } from "lucide-react";
import {
  useFieldArray,
  useWatch,
  type Control,
  type FieldErrors,
  type UseFormRegister,
  type UseFormSetValue,
} from "react-hook-form";

import { FormField } from "@/components/forms/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { QuestionEditorValues, QuestionType } from "@/features/assessments/types/assessment";
import { createDraftOptionId } from "@/features/assessments/utils/assessment-format";

function isSingleCorrectType(type: QuestionType) {
  return type === "SINGLE_CHOICE" || type === "TRUE_FALSE";
}

export function ObjectiveOptionsEditor({
  control,
  register,
  setValue,
  errors,
  type,
}: {
  control: Control<QuestionEditorValues>;
  register: UseFormRegister<QuestionEditorValues>;
  setValue: UseFormSetValue<QuestionEditorValues>;
  errors: FieldErrors<QuestionEditorValues>;
  type: QuestionType;
}) {
  const optionsFieldArray = useFieldArray({
    control,
    name: "options",
  });
  const watchedOptions = useWatch({
    control,
    name: "options",
  });

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold text-ink-800">Options</p>
        {type !== "TRUE_FALSE" ? (
          <Button
            size="sm"
            type="button"
            variant="outline"
            onClick={() =>
              optionsFieldArray.append({
                id: createDraftOptionId(),
                text: "",
                isCorrect: false,
                orderIndex: optionsFieldArray.fields.length,
              })
            }
          >
            Add option
          </Button>
        ) : null}
      </div>

      {optionsFieldArray.fields.map((field, index) => (
        <div
          className="grid gap-3 rounded-[24px] border border-ink-100 bg-white/70 p-4 md:grid-cols-[minmax(0,1fr)_160px_auto]"
          key={field.id}
        >
          <FormField label={`Option ${index + 1}`} error={errors.options?.[index]?.text?.message}>
            <Input placeholder={`Option ${index + 1}`} {...register(`options.${index}.text`)} />
          </FormField>

          <FormField label="Correct answer">
            <label className="flex h-12 items-center gap-3 rounded-2xl border border-ink-200 bg-white px-4 text-sm font-medium text-ink-700">
              <input
                checked={Boolean(watchedOptions?.[index]?.isCorrect)}
                type={isSingleCorrectType(type) ? "radio" : "checkbox"}
                onChange={(event) => {
                  const checked = event.target.checked;

                  if (isSingleCorrectType(type)) {
                    for (let optionIndex = 0; optionIndex < optionsFieldArray.fields.length; optionIndex += 1) {
                      setValue(`options.${optionIndex}.isCorrect`, optionIndex === index ? checked : false, {
                        shouldDirty: true,
                        shouldTouch: true,
                      });
                    }

                    return;
                  }

                  setValue(`options.${index}.isCorrect`, checked, {
                    shouldDirty: true,
                    shouldTouch: true,
                  });
                }}
              />
              {type === "MULTIPLE_CHOICE" ? "Mark as correct" : "Correct option"}
            </label>
          </FormField>

          {type !== "TRUE_FALSE" ? (
            <div className="flex items-end">
              <Button
                size="sm"
                type="button"
                variant="ghost"
                onClick={() => {
                  optionsFieldArray.remove(index);
                  const nextOptions = (watchedOptions ?? []).filter((_, optionIndex) => optionIndex !== index);
                  nextOptions.forEach((_, optionIndex) => {
                    setValue(`options.${optionIndex}.orderIndex`, optionIndex, {
                      shouldDirty: true,
                    });
                  });
                }}
              >
                <Trash2 className="size-4" />
                Remove
              </Button>
            </div>
          ) : null}
        </div>
      ))}

      {errors.options?.message ? <p className="text-xs font-medium text-danger-500">{errors.options.message}</p> : null}
    </div>
  );
}
