"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";

import { MultiSelectChecklist } from "@/components/forms/multi-select-checklist";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { addStudentsSchema } from "@/schemas/batch-membership";
import type { SelectionOption } from "@/types/entities";

type AddStudentsFormInput = z.input<typeof addStudentsSchema>;
type AddStudentsFormOutput = z.output<typeof addStudentsSchema>;

const defaultValues: AddStudentsFormInput = {
  studentIds: [],
};

interface AddStudentsModalProps {
  open: boolean;
  options: SelectionOption[];
  isLoadingOptions?: boolean;
  isSubmitting?: boolean;
  onClose: () => void;
  onSubmit: (values: AddStudentsFormOutput) => Promise<unknown>;
}

export function AddStudentsModal({
  open,
  options,
  isLoadingOptions,
  isSubmitting,
  onClose,
  onSubmit,
}: AddStudentsModalProps) {
  const form = useForm<AddStudentsFormInput, undefined, AddStudentsFormOutput>({
    resolver: zodResolver(addStudentsSchema),
    mode: "onChange",
    defaultValues,
  });

  useEffect(() => {
    if (!open) {
      form.reset(defaultValues);
    }
  }, [form, open]);

  const noOptionsAvailable = options.length === 0;

  const handleSubmit = form.handleSubmit(async (values) => {
    await onSubmit(values);
    form.reset(defaultValues);
    onClose();
  });

  return (
    <Modal
      description="Add more students to a live batch while keeping the original batch configuration intact."
      footer={
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button disabled={isSubmitting} type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            disabled={!form.formState.isValid || noOptionsAvailable}
            isLoading={isSubmitting}
            type="submit"
            onClick={handleSubmit}
          >
            Add students
          </Button>
        </div>
      }
      open={open}
      title="Add Students"
      onClose={onClose}
    >
      {isLoadingOptions ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, index) => (
            <div className="h-14 animate-pulse rounded-[24px] bg-ink-50" key={index} />
          ))}
        </div>
      ) : (
        <Controller
          control={form.control}
          name="studentIds"
          render={({ field }) => (
            <MultiSelectChecklist
              error={form.formState.errors.studentIds?.message}
              helperText={
                noOptionsAvailable
                  ? "All available students in this institute are already assigned to this batch."
                  : "Only students not already assigned to the batch are listed here. Assigned users will receive email notification with class details."
              }
              label="Available students"
              options={options}
              value={field.value ?? []}
              onChange={field.onChange}
            />
          )}
        />
      )}
    </Modal>
  );
}
