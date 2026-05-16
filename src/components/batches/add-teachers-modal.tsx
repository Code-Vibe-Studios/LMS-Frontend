"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";

import { MultiSelectChecklist } from "@/components/forms/multi-select-checklist";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { addTeachersSchema } from "@/schemas/batch-membership";
import type { SelectionOption } from "@/types/entities";

type AddTeachersFormInput = z.input<typeof addTeachersSchema>;
type AddTeachersFormOutput = z.output<typeof addTeachersSchema>;

const defaultValues: AddTeachersFormInput = {
  teacherIds: [],
};

interface AddTeachersModalProps {
  open: boolean;
  options: SelectionOption[];
  isLoadingOptions?: boolean;
  isSubmitting?: boolean;
  onClose: () => void;
  onSubmit: (values: AddTeachersFormOutput) => Promise<unknown>;
}

export function AddTeachersModal({
  open,
  options,
  isLoadingOptions,
  isSubmitting,
  onClose,
  onSubmit,
}: AddTeachersModalProps) {
  const form = useForm<AddTeachersFormInput, undefined, AddTeachersFormOutput>({
    resolver: zodResolver(addTeachersSchema),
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
      description="Add more teachers to an existing batch without recreating the cohort."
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
            Add teachers
          </Button>
        </div>
      }
      open={open}
      title="Add Teachers"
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
          name="teacherIds"
          render={({ field }) => (
            <MultiSelectChecklist
              error={form.formState.errors.teacherIds?.message}
              helperText={
                noOptionsAvailable
                  ? "All available teachers in this institute are already assigned to this batch."
                  : "Only teachers not already assigned to the batch are listed here. Assigned users will receive email notification with class details."
              }
              label="Available teachers"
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
