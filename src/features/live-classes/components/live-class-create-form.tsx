"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { FormField } from "@/components/forms/form-field";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { InlineError } from "@/components/ui/inline-error";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useBatchTeachers } from "@/hooks/use-batches";
import { createLiveClassSchema } from "@/features/live-classes/schemas/live-class-schemas";
import { LIVE_CLASS_JITSI_DOMAIN, validateLiveClassRecordingDomain } from "@/features/live-classes/constants";
import type { CreateLiveClassFormValues } from "@/features/live-classes/types/live-class";
import { toDateTimeLocalValue } from "@/features/live-classes/utils/live-class-format";
import type { Batch } from "@/types/entities";

type CreateLiveClassInput = z.input<typeof createLiveClassSchema>;
type CreateLiveClassOutput = z.output<typeof createLiveClassSchema>;

const defaultValues: CreateLiveClassInput = {
  title: "",
  description: "",
  batchId: "",
  teacherId: "",
  scheduledStartAt: "",
  scheduledEndAt: "",
  autoRecordEnabled: true,
  attendanceRequired: true,
};

export function LiveClassCreateForm({
  batches,
  isSubmitting,
  onSubmit,
}: {
  batches: Batch[];
  isSubmitting?: boolean;
  onSubmit: (values: CreateLiveClassFormValues) => Promise<void>;
}) {
  const form = useForm<CreateLiveClassInput, undefined, CreateLiveClassOutput>({
    resolver: zodResolver(createLiveClassSchema),
    defaultValues,
    mode: "onChange",
  });
  const selectedBatchId = form.watch("batchId");
  const selectedBatch = batches.find((batch) => String(batch.id) === selectedBatchId);
  const batchTeachersQuery = useBatchTeachers(Number(selectedBatchId || 0));
  const teacherOptions = batchTeachersQuery.data ?? [];

  useEffect(() => {
    const selectedTeacherId = form.getValues("teacherId");

    if (!selectedTeacherId) {
      return;
    }

    const stillAssigned = teacherOptions.some((teacher) => String(teacher.teacherId) === selectedTeacherId);

    if (!stillAssigned) {
      form.setValue("teacherId", "", {
        shouldDirty: true,
        shouldTouch: true,
      });
    }
  }, [form, teacherOptions]);

  useEffect(() => {
    if (form.getValues("scheduledStartAt")) {
      return;
    }

    const now = new Date();
    const plusHour = new Date(now.getTime() + 60 * 60 * 1000);

    form.reset({
      ...defaultValues,
      scheduledStartAt: toDateTimeLocalValue(now.toISOString()),
      scheduledEndAt: toDateTimeLocalValue(plusHour.toISOString()),
    });
  }, [form]);

  return (
    <Card>
      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-ocean-600">Scheduling</p>
      <h2 className="mt-3 font-display text-3xl text-ink-900">Create a live class</h2>
      <p className="mt-2 text-sm leading-6 text-ink-500">
        Institute operations users schedule batch-scoped live classes and select the assigned teacher who will host the session. Assigned users will be notified by email after scheduling.
      </p>

      <form
        className="mt-6 space-y-4"
        onSubmit={form.handleSubmit(async (values) => {
          const batchExists = batches.some((batch) => String(batch.id) === values.batchId);

          if (!batchExists) {
            form.setError("batchId", {
              message: "Selected batch is no longer available in this institute.",
            });
            return;
          }

          const teacherAssigned = teacherOptions.some((teacher) => String(teacher.teacherId) === values.teacherId);

          if (!teacherAssigned) {
            form.setError("teacherId", {
              message: "Selected teacher must already be assigned to this batch.",
            });
            return;
          }

          if (values.autoRecordEnabled) {
            const recordingDomainValidation = validateLiveClassRecordingDomain();

            debugRecordingValidation({
              autoRecordingEnabled: values.autoRecordEnabled,
              configuredJitsiDomain: LIVE_CLASS_JITSI_DOMAIN,
              isValid: recordingDomainValidation.isValid,
              message: recordingDomainValidation.message,
            });

            if (!recordingDomainValidation.isValid) {
              form.setError("autoRecordEnabled", {
                message: `${recordingDomainValidation.message} Configure NEXT_PUBLIC_JITSI_DOMAIN=meet.lms.codevibestudios.com.`,
              });
              return;
            }
          }

          await onSubmit(values);
        })}
      >
        <div className="grid gap-4 md:grid-cols-2">
          <FormField label="Title" required error={form.formState.errors.title?.message}>
            <Input placeholder="Saturday revision class" {...form.register("title")} />
          </FormField>
          <FormField label="Batch" required error={form.formState.errors.batchId?.message}>
            <Select {...form.register("batchId")}>
              <option value="">Select a batch</option>
              {batches.map((batch) => (
                <option key={batch.id} value={batch.id}>
                  {batch.name} • {batch.course.title}
                </option>
              ))}
            </Select>
          </FormField>
        </div>

        <FormField label="Description" error={form.formState.errors.description?.message}>
          <Textarea placeholder="What should students prepare before they join?" {...form.register("description")} />
        </FormField>

        <div className="grid gap-4 md:grid-cols-2">
          <FormField
            label="Teacher"
            required
            description={
              selectedBatch
                ? "Only teachers already assigned to this batch can host the session."
                : "Select a batch first to load its assigned teachers."
            }
            error={form.formState.errors.teacherId?.message}
          >
            <Select {...form.register("teacherId")} disabled={!selectedBatch || batchTeachersQuery.isLoading}>
              <option value="">{selectedBatch ? "Select a teacher" : "Select a batch first"}</option>
              {teacherOptions.map((teacher) => (
                <option key={teacher.id} value={teacher.teacherId}>
                  {teacher.fullName}
                </option>
              ))}
            </Select>
          </FormField>
          <FormField
            label="Auto recording"
            description="Recordings are saved automatically after the class ends. Processing time depends on class duration."
            error={form.formState.errors.autoRecordEnabled?.message}
          >
            <label className="flex h-11 items-center gap-3 rounded-full border border-ink-200 bg-white px-4 text-sm font-medium text-ink-700">
              <input className="size-4" type="checkbox" {...form.register("autoRecordEnabled")} />
              Enable automatic recording
            </label>
          </FormField>
        </div>

        <FormField label="Attendance" description="Track attendance silently for this live class and make it available for export later.">
          <label className="flex h-11 items-center gap-3 rounded-full border border-ink-200 bg-white px-4 text-sm font-medium text-ink-700">
            <input className="size-4" type="checkbox" {...form.register("attendanceRequired")} />
            Attendance is required for this class
          </label>
        </FormField>

        <div className="grid gap-4 md:grid-cols-2">
          <FormField label="Scheduled start" required error={form.formState.errors.scheduledStartAt?.message}>
            <Input type="datetime-local" {...form.register("scheduledStartAt")} />
          </FormField>
          <FormField label="Scheduled end" required error={form.formState.errors.scheduledEndAt?.message}>
            <Input type="datetime-local" {...form.register("scheduledEndAt")} />
          </FormField>
        </div>

        {selectedBatch && !batchTeachersQuery.isLoading && !teacherOptions.length ? (
          <InlineError message="No teachers are assigned to this batch yet. Assign a teacher before scheduling a live class." />
        ) : null}

        <div className="flex justify-end">
          <Button
            disabled={!form.formState.isValid || isSubmitting || Boolean(selectedBatch && !teacherOptions.length)}
            isLoading={isSubmitting}
            size="lg"
            type="submit"
          >
            Schedule live class
          </Button>
        </div>
      </form>
    </Card>
  );
}

function debugRecordingValidation(details: Record<string, unknown>) {
  if (process.env.NODE_ENV === "production") {
    return;
  }

  console.info("[LMS live class] recording validation result", details);
}
