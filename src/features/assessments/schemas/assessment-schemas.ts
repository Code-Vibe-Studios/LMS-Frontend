import { z } from "zod";

const optionSchema = z.object({
  id: z.string().optional(),
  text: z.string().min(1, "Option text is required."),
  isCorrect: z.boolean(),
  orderIndex: z.number().int().min(0),
});

export const questionEditorSchema = z
  .object({
    id: z.string().optional(),
    questionText: z.string().min(5, "Question text must be at least 5 characters."),
    type: z.enum(["SINGLE_CHOICE", "MULTIPLE_CHOICE", "TRUE_FALSE", "SHORT_ANSWER", "LONG_ANSWER"]),
    marks: z.number().min(1, "Marks must be at least 1."),
    negativeMarks: z.number().min(0, "Negative marks cannot be negative."),
    required: z.boolean(),
    options: z.array(optionSchema),
    explanation: z.string().optional(),
    expectedAnswerGuidance: z.string().optional(),
  })
  .superRefine((value, ctx) => {
    if (value.type === "SINGLE_CHOICE" || value.type === "MULTIPLE_CHOICE" || value.type === "TRUE_FALSE") {
      if (value.type === "TRUE_FALSE") {
        if (value.options.length !== 2) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["options"],
            message: "True/False questions must have exactly two options.",
          });
        }
      } else if (value.options.length < 2) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["options"],
          message: "Objective questions need at least two options.",
        });
      }

      const correctCount = value.options.filter((option) => option.isCorrect).length;

      if (value.type === "SINGLE_CHOICE" && correctCount !== 1) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["options"],
          message: "Single choice questions must have exactly one correct answer.",
        });
      }

      if ((value.type === "MULTIPLE_CHOICE" || value.type === "TRUE_FALSE") && correctCount < 1) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["options"],
          message: "Select at least one correct answer.",
        });
      }
    }

    if (value.negativeMarks > value.marks) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["negativeMarks"],
        message: "Negative marks cannot exceed question marks.",
      });
    }
  });

export const assessmentFormSchema = z
  .object({
    title: z.string().min(3, "Title must be at least 3 characters."),
    description: z.string().max(5000, "Description must be 5000 characters or less."),
    instructions: z.string().max(10000, "Instructions must be 10000 characters or less."),
    courseId: z.string().min(1, "Select a course."),
    batchId: z.string().min(1, "Select a batch."),
    type: z.enum(["PRACTICE", "QUIZ", "EXAM", "GRADED"]),
    startAt: z.string().min(1, "Select a start date and time."),
    endAt: z.string().min(1, "Select an end date and time."),
    durationMinutes: z.number().min(1, "Duration must be at least 1 minute."),
    totalMarks: z.number().min(1, "Total marks must be at least 1."),
    passMarks: z.number().min(0, "Pass marks cannot be negative."),
    maxAttempts: z.number().min(1, "At least one attempt must be allowed."),
    allowLateSubmission: z.boolean(),
    shuffleQuestions: z.boolean(),
    shuffleOptions: z.boolean(),
    resultPublishMode: z.enum(["IMMEDIATE", "AFTER_EVALUATION", "MANUAL_RELEASE"]),
    notifyStudentsByEmail: z.boolean(),
    emailCustomMessage: z.string().max(2000, "Custom email message must be 2000 characters or less."),
    questions: z.array(questionEditorSchema),
  })
  .superRefine((value, ctx) => {
    const start = new Date(value.startAt);
    const end = new Date(value.endAt);

    if (Number.isNaN(start.getTime())) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["startAt"],
        message: "Start time is invalid.",
      });
    }

    if (Number.isNaN(end.getTime())) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["endAt"],
        message: "End time is invalid.",
      });
    }

    if (!Number.isNaN(start.getTime()) && !Number.isNaN(end.getTime()) && start >= end) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["endAt"],
        message: "End time must be after the start time.",
      });
    }

    if (value.passMarks > value.totalMarks) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["passMarks"],
        message: "Pass marks cannot exceed total marks.",
      });
    }
  });

export const submitAssessmentSchema = z.object({
  confirm: z.literal(true),
});

export const evaluationSchema = z.object({
  overallFeedback: z.string().optional(),
  questionEvaluations: z.array(
    z.object({
      questionId: z.string().min(1),
      awardedMarks: z.number().min(0),
      feedback: z.string().optional(),
    }),
  ),
});
