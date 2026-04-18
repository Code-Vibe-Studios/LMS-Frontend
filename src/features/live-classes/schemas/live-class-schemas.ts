import { z } from "zod";

export const createLiveClassSchema = z
  .object({
    title: z.string().min(3, "Title must be at least 3 characters."),
    description: z.string().max(5000, "Description must be 5000 characters or less."),
    batchId: z.string().min(1, "Select a batch."),
    teacherId: z.string().min(1, "Select a teacher."),
    scheduledStartAt: z.string().min(1, "Select a start time."),
    scheduledEndAt: z.string().min(1, "Select an end time."),
    autoRecordEnabled: z.boolean(),
    attendanceRequired: z.boolean(),
  })
  .superRefine((value, ctx) => {
    const start = new Date(value.scheduledStartAt);
    const end = new Date(value.scheduledEndAt);

    if (Number.isNaN(start.getTime())) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["scheduledStartAt"],
        message: "Start time is invalid.",
      });
    }

    if (Number.isNaN(end.getTime())) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["scheduledEndAt"],
        message: "End time is invalid.",
      });
    }

    if (!Number.isNaN(start.getTime()) && !Number.isNaN(end.getTime()) && start >= end) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["scheduledEndAt"],
        message: "End time must be after the start time.",
      });
    }
  });
