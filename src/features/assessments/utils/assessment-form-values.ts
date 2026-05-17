import type { AssessmentDetail, AssessmentFormValues, AssessmentUpsertPayload } from "@/features/assessments/types/assessment";

export function createDefaultAssessmentFormValues(): AssessmentFormValues {
  const now = new Date();
  const end = new Date(now.getTime() + 60 * 60 * 1000);

  return {
    title: "",
    description: "",
    instructions: "",
    courseId: "",
    batchId: "",
    type: "QUIZ",
    startAt: toDateTimeLocalValue(now.toISOString()),
    endAt: toDateTimeLocalValue(end.toISOString()),
    durationMinutes: 60,
    totalMarks: 100,
    passMarks: 40,
    maxAttempts: 1,
    allowLateSubmission: false,
    shuffleQuestions: false,
    shuffleOptions: false,
    resultPublishMode: "AFTER_EVALUATION",
    notifyStudentsByEmail: true,
    emailCustomMessage: "",
    questions: [],
  };
}

export function mapAssessmentToFormValues(assessment: AssessmentDetail): AssessmentFormValues {
  return {
    title: assessment.title,
    description: assessment.description ?? "",
    instructions: assessment.instructions ?? "",
    courseId: String(assessment.course.id),
    batchId: String(assessment.batch.id),
    type: assessment.type,
    startAt: toDateTimeLocalValue(assessment.startAt),
    endAt: toDateTimeLocalValue(assessment.endAt),
    durationMinutes: assessment.durationMinutes,
    totalMarks: assessment.totalMarks,
    passMarks: assessment.passMarks,
    maxAttempts: assessment.maxAttempts,
    allowLateSubmission: assessment.allowLateSubmission,
    shuffleQuestions: assessment.shuffleQuestions,
    shuffleOptions: false,
    resultPublishMode: assessment.resultPublishMode,
    notifyStudentsByEmail: true,
    emailCustomMessage: "",
    questions: assessment.questions.map((question) => ({
      ...question,
      negativeMarks: question.negativeMarks ?? 0,
    })),
  };
}

export function mapFormValuesToAssessmentPayload(values: AssessmentFormValues): AssessmentUpsertPayload {
  return {
    title: values.title.trim(),
    description: values.description.trim() || null,
    instructions: values.instructions.trim() || null,
    courseId: Number(values.courseId),
    batchId: Number(values.batchId),
    type: values.type,
    startAt: new Date(values.startAt).toISOString(),
    endAt: new Date(values.endAt).toISOString(),
    durationMinutes: values.durationMinutes,
    totalMarks: values.totalMarks,
    passMarks: values.passMarks,
    maxAttempts: values.maxAttempts,
    allowLateSubmission: values.allowLateSubmission,
    shuffleQuestions: values.shuffleQuestions,
    shuffleOptions: values.shuffleOptions,
    resultPublishMode: values.resultPublishMode,
    notifyStudents: values.notifyStudentsByEmail,
    customMessage: values.emailCustomMessage.trim() || null,
    questions: values.questions.map((question, index) => ({
      id: question.id?.startsWith("question_") ? null : question.id ?? null,
      questionText: question.questionText.trim(),
      type: question.type,
      marks: question.marks,
      negativeMarks: question.negativeMarks,
      required: question.required,
      orderIndex: index,
      options:
        question.options.length > 0
          ? question.options.map((option, optionIndex) => ({
              id: option.id?.startsWith("option_") ? null : option.id ?? null,
              text: option.text.trim(),
              isCorrect: option.isCorrect,
              orderIndex: optionIndex,
            }))
          : undefined,
      explanation: question.explanation?.trim() || null,
      expectedAnswerGuidance: question.expectedAnswerGuidance?.trim() || null,
    })),
  };
}

function toDateTimeLocalValue(value?: string | null) {
  if (!value) {
    return "";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  const pad = (input: number) => String(input).padStart(2, "0");

  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(
    date.getMinutes(),
  )}`;
}
