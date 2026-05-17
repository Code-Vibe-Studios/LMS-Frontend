import type {
  AssessmentStatus,
  AssessmentType,
  QuestionType,
  ResultPublishMode,
  SubmissionStatus,
} from "@/features/assessments/types/assessment";

export function formatAssessmentWindow(startAt?: string | null, endAt?: string | null) {
  if (!startAt && !endAt) {
    return "—";
  }

  const start = startAt ? new Date(startAt) : null;
  const end = endAt ? new Date(endAt) : null;

  const formattedStart = start ? start.toLocaleString() : "—";
  const formattedEnd = end ? end.toLocaleString() : "—";

  return `${formattedStart} to ${formattedEnd}`;
}

export function formatAssessmentType(type: AssessmentType) {
  switch (type) {
    case "GRADED":
      return "Graded";
    case "EXAM":
      return "Exam";
    case "QUIZ":
      return "Quiz";
    default:
      return "Practice";
  }
}

export function formatAssessmentStatus(status: AssessmentStatus) {
  switch (status) {
    case "PUBLISHED":
      return "Published";
    case "CLOSED":
      return "Closed";
    case "ARCHIVED":
      return "Archived";
    default:
      return "Draft";
  }
}

export function formatSubmissionStatus(status: SubmissionStatus) {
  switch (status) {
    case "IN_PROGRESS":
      return "In progress";
    case "SUBMITTED":
      return "Submitted";
    case "AUTO_EVALUATED":
      return "Auto evaluated";
    case "PENDING_EVALUATION":
      return "Pending evaluation";
    case "MANUAL_EVALUATION_PENDING":
      return "Manual evaluation pending";
    case "EVALUATED":
      return "Evaluated";
    case "RESULT_RELEASED":
      return "Result released";
    case "RESULT_PUBLISHED":
      return "Result published";
    case "EXPIRED":
      return "Expired";
    default:
      return "Not started";
  }
}

export function formatQuestionType(type: QuestionType) {
  switch (type) {
    case "SINGLE_CHOICE":
      return "Single choice";
    case "MULTIPLE_CHOICE":
      return "Multiple choice";
    case "TRUE_FALSE":
      return "True/False";
    case "SHORT_ANSWER":
      return "Short answer";
    default:
      return "Long answer";
  }
}

export function formatResultPublishMode(mode: ResultPublishMode) {
  switch (mode) {
    case "AFTER_EVALUATION":
      return "After evaluation";
    case "MANUAL_RELEASE":
      return "Manual release";
    default:
      return "Immediate";
  }
}

export function formatMarks(value?: number | null, total?: number | null) {
  if (value == null && total == null) {
    return "—";
  }

  if (total == null) {
    return String(value ?? "—");
  }

  return `${value ?? 0}/${total}`;
}

export function formatPercentage(value?: number | null) {
  if (value == null) {
    return "—";
  }

  return `${value.toFixed(1)}%`;
}

export function createDraftQuestionId() {
  return `question_${Math.random().toString(36).slice(2, 10)}`;
}

export function createDraftOptionId() {
  return `option_${Math.random().toString(36).slice(2, 10)}`;
}
