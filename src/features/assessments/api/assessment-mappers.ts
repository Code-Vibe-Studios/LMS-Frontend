"use client";

import { normalizeEntity } from "@/lib/api/helpers";
import type {
  AssessmentAnalytics,
  AssessmentAnalyticsSummary,
  AssessmentAttempt,
  AssessmentCourseSummary,
  AssessmentDetail,
  AssessmentQuestion,
  AssessmentQuestionOption,
  AssessmentResult,
  AssessmentStatus,
  AssessmentSubmissionSummary,
  AssessmentSummary,
  AssessmentTeacherSummary,
  AssessmentType,
  QuestionType,
  ResultPublishMode,
  SubmissionStatus,
} from "@/features/assessments/types/assessment";

function asRecord(value: unknown) {
  return value && typeof value === "object" ? (value as Record<string, unknown>) : {};
}

function readRecord(value: Record<string, unknown>, keys: string[]) {
  for (const key of keys) {
    const candidate = value[key];

    if (candidate && typeof candidate === "object" && !Array.isArray(candidate)) {
      return candidate as Record<string, unknown>;
    }
  }

  return undefined;
}

function readArray(value: Record<string, unknown>, keys: string[]) {
  for (const key of keys) {
    const candidate = value[key];

    if (Array.isArray(candidate)) {
      return candidate;
    }
  }

  return [];
}

function readString(value: Record<string, unknown>, keys: string[], fallback = "") {
  for (const key of keys) {
    const candidate = value[key];

    if (typeof candidate === "string" && candidate.trim()) {
      return candidate;
    }

    if (typeof candidate === "number" && Number.isFinite(candidate)) {
      return String(candidate);
    }
  }

  return fallback;
}

function readNullableString(value: Record<string, unknown>, keys: string[]) {
  for (const key of keys) {
    const candidate = value[key];

    if (typeof candidate === "string" && candidate.trim()) {
      return candidate;
    }

    if (candidate === null) {
      return null;
    }
  }

  return undefined;
}

function readNumber(value: Record<string, unknown>, keys: string[], fallback = 0) {
  for (const key of keys) {
    const candidate = value[key];

    if (typeof candidate === "number" && Number.isFinite(candidate)) {
      return candidate;
    }

    if (typeof candidate === "string" && candidate.trim() && Number.isFinite(Number(candidate))) {
      return Number(candidate);
    }
  }

  return fallback;
}

function readBoolean(value: Record<string, unknown>, keys: string[], fallback = false) {
  for (const key of keys) {
    const candidate = value[key];

    if (typeof candidate === "boolean") {
      return candidate;
    }

    if (typeof candidate === "string") {
      if (candidate.toLowerCase() === "true") {
        return true;
      }

      if (candidate.toLowerCase() === "false") {
        return false;
      }
    }
  }

  return fallback;
}

function parseAssessmentStatus(value: string): AssessmentStatus {
  const normalized = value.trim().toUpperCase();

  switch (normalized) {
    case "PUBLISHED":
    case "CLOSED":
    case "ARCHIVED":
      return normalized;
    default:
      return "DRAFT";
  }
}

function parseAssessmentType(value: string): AssessmentType {
  const normalized = value.trim().toUpperCase();

  switch (normalized) {
    case "PRACTICE":
    case "QUIZ":
    case "EXAM":
    case "GRADED":
      return normalized;
    default:
      return "PRACTICE";
  }
}

function parseResultPublishMode(value: string): ResultPublishMode {
  const normalized = value.trim().toUpperCase();

  switch (normalized) {
    case "AFTER_EVALUATION":
    case "MANUAL_RELEASE":
      return normalized;
    default:
      return "IMMEDIATE";
  }
}

function parseQuestionType(value: string): QuestionType {
  const normalized = value.trim().toUpperCase();

  switch (normalized) {
    case "SINGLE_CHOICE":
    case "MULTIPLE_CHOICE":
    case "TRUE_FALSE":
    case "SHORT_ANSWER":
    case "LONG_ANSWER":
      return normalized;
    default:
      return "SHORT_ANSWER";
  }
}

function parseSubmissionStatus(value: string): SubmissionStatus {
  const normalized = value.trim().toUpperCase();

  switch (normalized) {
    case "IN_PROGRESS":
    case "SUBMITTED":
    case "AUTO_EVALUATED":
    case "PENDING_EVALUATION":
    case "MANUAL_EVALUATION_PENDING":
    case "EVALUATED":
    case "RESULT_RELEASED":
    case "RESULT_PUBLISHED":
    case "EXPIRED":
      return normalized;
    default:
      return "NOT_STARTED";
  }
}

function mapCourseSummary(payload: unknown): AssessmentCourseSummary {
  const value = asRecord(payload);

  return {
    id: readNumber(value, ["id", "courseId"]),
    title: readString(value, ["title", "courseTitle"], "Course"),
    category: readNullableString(value, ["category", "courseCategory"]) ?? null,
  };
}

function mapBatchSummary(payload: unknown, fallbackCourse?: AssessmentCourseSummary) {
  const value = asRecord(payload);

  return {
    id: readNumber(value, ["id", "batchId"]),
    name: readString(value, ["name", "batchName"], "Batch"),
    courseId: readNumber(value, ["courseId"], fallbackCourse?.id ?? 0) || null,
    courseTitle: readNullableString(value, ["courseTitle"]) ?? fallbackCourse?.title ?? null,
  };
}

function mapTeacherSummary(payload: unknown): AssessmentTeacherSummary {
  const value = asRecord(payload);

  return {
    id: readNumber(value, ["id", "teacherId", "createdByTeacherId", "hostTeacherId"]),
    fullName: readString(value, ["fullName", "teacherName", "createdByTeacherName", "hostTeacherName"], "Teacher"),
    email: readNullableString(value, ["email", "teacherEmail"]) ?? null,
  };
}

export function mapQuestionOption(payload: unknown, index = 0): AssessmentQuestionOption {
  const value = asRecord(payload);

  return {
    id: readString(value, ["id", "optionId"], `option_${index + 1}`),
    text: readString(value, ["text", "optionText", "label"], "Option"),
    isCorrect: readBoolean(value, ["isCorrect", "correct"], false),
    orderIndex: readNumber(value, ["orderIndex", "displayOrder"], index),
  };
}

export function mapQuestion(payload: unknown, index = 0): AssessmentQuestion {
  const value = asRecord(payload);
  const options = readArray(value, ["options", "choices"]).map((option, optionIndex) =>
    mapQuestionOption(option, optionIndex),
  );

  return {
    id: readString(value, ["id", "questionId"], `question_${index + 1}`),
    questionText: readString(value, ["questionText", "text", "prompt"], "Untitled question"),
    type: parseQuestionType(readString(value, ["type", "questionType"], "SHORT_ANSWER")),
    marks: readNumber(value, ["marks", "score"], 1),
    negativeMarks: readNumber(value, ["negativeMarks"], 0),
    required: readBoolean(value, ["required"], true),
    orderIndex: readNumber(value, ["orderIndex", "displayOrder"], index),
    options,
    explanation: readNullableString(value, ["explanation", "solution"]) ?? undefined,
    expectedAnswerGuidance: readNullableString(value, ["expectedAnswerGuidance", "guidance", "rubric"]) ?? undefined,
  };
}

export function mapAssessmentSummary(payload: unknown): AssessmentSummary {
  const value = asRecord(payload);
  const embeddedCourse = readRecord(value, ["course", "courseSummary"]);
  const course = mapCourseSummary(
    embeddedCourse ?? {
      courseId: readNumber(value, ["courseId"]),
      courseTitle: readString(value, ["courseTitle"], "Course"),
      courseCategory: readNullableString(value, ["courseCategory"]) ?? null,
    },
  );
  const embeddedBatch = readRecord(value, ["batch", "batchSummary"]);
  const batch = mapBatchSummary(
    embeddedBatch ?? {
      batchId: readNumber(value, ["batchId"]),
      batchName: readString(value, ["batchName"], "Batch"),
      courseId: course.id,
      courseTitle: course.title,
    },
    course,
  );
  const embeddedTeacher = readRecord(value, ["teacher", "teacherSummary", "createdByTeacher"]);

  return {
    id: readNumber(value, ["id", "assessmentId"]),
    title: readString(value, ["title"], "Untitled assessment"),
    description: readNullableString(value, ["description"]) ?? "",
    instructions: readNullableString(value, ["instructions"]) ?? "",
    type: parseAssessmentType(readString(value, ["type", "assessmentType"], "PRACTICE")),
    status: parseAssessmentStatus(readString(value, ["status"], "DRAFT")),
    resultPublishMode: parseResultPublishMode(readString(value, ["resultPublishMode"], "IMMEDIATE")),
    course,
    batch,
    teacher: embeddedTeacher ? mapTeacherSummary(embeddedTeacher) : null,
    startAt: readString(value, ["startAt", "scheduledStartAt", "startsAt"]),
    endAt: readString(value, ["endAt", "scheduledEndAt", "endsAt"]),
    durationMinutes: readNumber(value, ["durationMinutes", "duration"]),
    totalMarks: readNumber(value, ["totalMarks", "maxMarks"], 0),
    passMarks: readNumber(value, ["passMarks"], 0),
    maxAttempts: readNumber(value, ["maxAttempts"], 1),
    allowLateSubmission: readBoolean(value, ["allowLateSubmission"], false),
    shuffleQuestions: readBoolean(value, ["shuffleQuestions"], false),
    questionCount: readNumber(value, ["questionCount"], 0),
    submissionCount: readNumber(value, ["submissionCount", "attemptCount"], 0),
    pendingEvaluationCount: readNumber(value, ["pendingEvaluationCount"], 0),
    attemptsUsed: readNumber(value, ["attemptsUsed"], 0) || null,
    attemptsLeft: readNumber(value, ["attemptsLeft"], 0) || null,
    studentState: parseSubmissionStatus(readString(value, ["studentState", "attemptStatus"], "NOT_STARTED")),
    resultAvailable: readBoolean(value, ["resultAvailable", "canViewResult"], false),
    currentAttemptId: readNumber(value, ["currentAttemptId", "activeAttemptId"], 0) || null,
    canEdit: readBoolean(value, ["canEdit"], parseAssessmentStatus(readString(value, ["status"], "DRAFT")) === "DRAFT"),
    canPublish: readBoolean(value, ["canPublish"], true),
    canClose: readBoolean(value, ["canClose"], parseAssessmentStatus(readString(value, ["status"], "DRAFT")) === "PUBLISHED"),
    canArchive: readBoolean(value, ["canArchive"], false),
    canDuplicate: readBoolean(value, ["canDuplicate"], true),
    canViewAnalytics: readBoolean(value, ["canViewAnalytics"], true),
    canEvaluate: readBoolean(value, ["canEvaluate"], true),
    canViewSubmissions: readBoolean(value, ["canViewSubmissions"], true),
    canStartAttempt: readBoolean(value, ["canStartAttempt"], true),
    canContinueAttempt: readBoolean(value, ["canContinueAttempt"], false),
    canViewResult: readBoolean(value, ["canViewResult"], false),
    immutableAfterPublish: readBoolean(value, ["immutableAfterPublish"], false),
    createdAt: readNullableString(value, ["createdAt"]) ?? null,
    updatedAt: readNullableString(value, ["updatedAt"]) ?? null,
    publishedAt: readNullableString(value, ["publishedAt"]) ?? null,
    closedAt: readNullableString(value, ["closedAt"]) ?? null,
  };
}

export function mapSubmissionSummary(payload: unknown): AssessmentSubmissionSummary {
  const value = asRecord(payload);

  return {
    attemptId: readNumber(value, ["attemptId", "id"]),
    assessmentId: readNumber(value, ["assessmentId"]),
    attemptNumber: readNumber(value, ["attemptNumber"], 1),
    studentId: readNumber(value, ["studentId"], 0) || null,
    studentName: readString(value, ["studentName", "fullName"], "Student"),
    studentEmail: readNullableString(value, ["studentEmail", "email"]) ?? null,
    status: parseSubmissionStatus(readString(value, ["status"], "SUBMITTED")),
    startedAt: readNullableString(value, ["startedAt"]) ?? null,
    submittedAt: readNullableString(value, ["submittedAt"]) ?? null,
    evaluatedAt: readNullableString(value, ["evaluatedAt"]) ?? null,
    totalMarks: readNumber(value, ["totalMarks", "maxMarks"]),
    awardedMarks: readNumber(value, ["awardedMarks", "score"], 0) || null,
    percentage: readNumber(value, ["percentage"], 0) || null,
    pendingSubjectiveCount: readNumber(value, ["pendingSubjectiveCount"], 0) || null,
    resultReleased: readBoolean(value, ["resultReleased"], false),
  };
}

export function mapAttempt(payload: unknown): AssessmentAttempt {
  const value = asRecord(normalizeEntity(payload));
  const questions = readArray(value, ["questions", "answers"]).map((question, index) => {
    const questionRecord = asRecord(question);
    const baseQuestion = mapQuestion(question, index);
    const responsePayload = readRecord(questionRecord, ["response", "answer"]);
    const evaluationPayload = readRecord(questionRecord, ["evaluation", "review"]);

    return {
      ...baseQuestion,
      response: responsePayload
        ? {
            questionId: baseQuestion.id,
            selectedOptionIds: readArray(responsePayload, ["selectedOptionIds", "selectedAnswers"]).map(String),
            textAnswer: readNullableString(responsePayload, ["textAnswer", "answerText"]) ?? null,
            booleanAnswer:
              "booleanAnswer" in responsePayload
                ? readBoolean(responsePayload, ["booleanAnswer"], false)
                : "trueFalseAnswer" in responsePayload
                  ? readBoolean(responsePayload, ["trueFalseAnswer"], false)
                  : null,
            markedForReview:
              "markedForReview" in responsePayload
                ? readBoolean(responsePayload, ["markedForReview"], false)
                : false,
            savedAt: readNullableString(responsePayload, ["savedAt", "updatedAt"]) ?? null,
          }
        : null,
      evaluation: evaluationPayload
        ? {
            questionId: baseQuestion.id,
            awardedMarks: readNumber(evaluationPayload, ["awardedMarks", "score"], 0) || null,
            feedback: readNullableString(evaluationPayload, ["feedback"]) ?? null,
            isCorrect:
              "isCorrect" in evaluationPayload ? readBoolean(evaluationPayload, ["isCorrect"], false) : null,
          }
        : null,
    };
  });

  return {
    attemptId: readNumber(value, ["attemptId", "id"]),
    assessmentId: readNumber(value, ["assessmentId"]),
    attemptNumber: readNumber(value, ["attemptNumber"], 1),
    studentId: readNumber(value, ["studentId"], 0) || null,
    studentName: readNullableString(value, ["studentName", "fullName"]) ?? null,
    studentEmail: readNullableString(value, ["studentEmail", "email"]) ?? null,
    status: parseSubmissionStatus(readString(value, ["status"], "IN_PROGRESS")),
    startedAt: readNullableString(value, ["startedAt"]) ?? null,
    submittedAt: readNullableString(value, ["submittedAt"]) ?? null,
    expiresAt: readNullableString(value, ["expiresAt"]) ?? null,
    remainingSeconds: readNumber(value, ["remainingSeconds", "timeLeftSeconds"], 0) || null,
    totalMarks: readNumber(value, ["totalMarks", "maxMarks"]),
    awardedMarks: readNumber(value, ["awardedMarks", "score"], 0) || null,
    overallFeedback: readNullableString(value, ["overallFeedback", "teacherFeedback"]) ?? null,
    percentage: readNumber(value, ["percentage"], 0) || null,
    passed: "passed" in value ? readBoolean(value, ["passed"], false) : null,
    pendingSubjectiveCount: readNumber(value, ["pendingSubjectiveCount"], 0) || null,
    resultReleased: readBoolean(value, ["resultReleased"], false),
    autosaveSupported: readBoolean(value, ["autosaveSupported"], true),
    evaluationFinalized: readBoolean(value, ["evaluationFinalized"], false),
    connected: readBoolean(value, ["connected", "isConnected", "online"], true),
    questions,
  };
}

export function mapAssessmentDetail(payload: unknown): AssessmentDetail {
  const value = asRecord(normalizeEntity(payload));
  const questions = readArray(value, ["questions"]).map((question, index) => mapQuestion(question, index));
  const currentAttemptPayload = readRecord(value, ["currentAttempt", "activeAttempt"]);
  const latestResultPayload = readRecord(value, ["latestResult", "result"]);

  return {
    ...mapAssessmentSummary(value),
    questions,
    lifecycleMessage: readNullableString(value, ["lifecycleMessage"]) ?? null,
    resultReleasedAt: readNullableString(value, ["resultReleasedAt"]) ?? null,
    currentAttempt: currentAttemptPayload ? mapAttempt(currentAttemptPayload) : null,
    latestResult: latestResultPayload ? mapResult(latestResultPayload) : null,
  };
}

export function mapResult(payload: unknown): AssessmentResult {
  const value = asRecord(normalizeEntity(payload));
  const questionResults = readArray(value, ["questionResults", "results"]).map((item) => {
    const result = asRecord(item);

    return {
      questionId: readString(result, ["questionId", "id"]),
      questionText: readString(result, ["questionText", "text"], "Question"),
      type: parseQuestionType(readString(result, ["type", "questionType"], "SHORT_ANSWER")),
      marks: readNumber(result, ["marks"], 0),
      awardedMarks: readNumber(result, ["awardedMarks", "score"], 0),
      feedback: readNullableString(result, ["feedback"]) ?? null,
      isCorrect: "isCorrect" in result ? readBoolean(result, ["isCorrect"], false) : null,
      selectedOptionIds: readArray(result, ["selectedOptionIds", "selectedAnswers"]).map(String),
      correctOptionIds: readArray(result, ["correctOptionIds", "correctAnswers"]).map(String),
      textAnswer: readNullableString(result, ["textAnswer", "answerText"]) ?? null,
    };
  });

  return {
    attemptId: readNumber(value, ["attemptId", "id"]),
    assessmentId: readNumber(value, ["assessmentId"]),
    assessmentTitle: readString(value, ["assessmentTitle", "title"], "Assessment"),
    obtainedMarks: readNumber(value, ["obtainedMarks", "awardedMarks", "score"], 0),
    totalMarks: readNumber(value, ["totalMarks", "maxMarks"], 0),
    percentage: readNumber(value, ["percentage"], 0),
    passed: readBoolean(value, ["passed"], false),
    feedback: readNullableString(value, ["feedback", "teacherFeedback"]) ?? null,
    resultReleasedAt: readNullableString(value, ["resultReleasedAt", "releasedAt"]) ?? null,
    evaluationPending: readBoolean(value, ["evaluationPending"], false),
    grade: readNullableString(value, ["grade"]) ?? null,
    submittedAt: readNullableString(value, ["submittedAt"]) ?? null,
    timeTakenSeconds: readNumber(value, ["timeTakenSeconds", "durationTakenSeconds"], 0) || null,
    canViewAnswerKey: readBoolean(value, ["canViewAnswerKey", "showCorrectAnswers"], true),
    questionResults,
  };
}

export function mapAnalyticsSummary(payload: unknown): AssessmentAnalyticsSummary {
  const value = asRecord(normalizeEntity(payload));

  return {
    totalAssessments: readNumber(value, ["totalAssessments"], 0),
    publishedAssessments: readNumber(value, ["publishedAssessments"], 0),
    activeAssessments: readNumber(value, ["activeAssessments"], 0),
    pendingEvaluationCount: readNumber(value, ["pendingEvaluationCount"], 0),
    evaluatedCount: readNumber(value, ["evaluatedCount"], 0),
    totalSubmissions: readNumber(value, ["totalSubmissions"], 0),
    passCount: readNumber(value, ["passCount"], 0),
    failCount: readNumber(value, ["failCount"], 0),
    averageScore: readNumber(value, ["averageScore"], 0) || null,
  };
}

export function mapTeacherAnalytics(payload: unknown): AssessmentAnalytics {
  const value = asRecord(normalizeEntity(payload));
  const summary = mapAnalyticsSummary(value);
  const questionWiseDifficulty = readArray(value, ["questionWiseDifficulty", "questionAnalytics"]).map((item) => {
    const record = asRecord(item);

    return {
      questionId: readString(record, ["questionId", "id"]),
      questionText: readString(record, ["questionText", "text"], "Question"),
      type: parseQuestionType(readString(record, ["type", "questionType"], "SHORT_ANSWER")),
      totalAttempts: readNumber(record, ["totalAttempts", "attemptCount"], 0),
      correctCount: readNumber(record, ["correctCount"], 0),
      incorrectCount: readNumber(record, ["incorrectCount"], 0),
      skippedCount: readNumber(record, ["skippedCount"], 0),
      averageScore: readNumber(record, ["averageScore"], 0),
      difficultyScore: readNumber(record, ["difficultyScore"], 0),
    };
  });
  const studentPerformance = readArray(value, ["studentPerformance", "studentTable", "students"]).map((item) => {
    const record = asRecord(item);

    return {
      attemptId: readNumber(record, ["attemptId", "id"]),
      studentId: readNumber(record, ["studentId"], 0) || null,
      studentName: readString(record, ["studentName", "fullName"], "Student"),
      studentEmail: readNullableString(record, ["studentEmail", "email"]) ?? null,
      status: parseSubmissionStatus(readString(record, ["status"], "SUBMITTED")),
      submittedAt: readNullableString(record, ["submittedAt"]) ?? null,
      score: readNumber(record, ["score", "awardedMarks"], 0) || null,
      totalMarks: readNumber(record, ["totalMarks", "maxMarks"], 0),
      percentage: readNumber(record, ["percentage"], 0) || null,
      passed: "passed" in record ? readBoolean(record, ["passed"], false) : null,
    };
  });

  return {
    ...summary,
    assessmentId: readNumber(value, ["assessmentId", "id"], 0),
    totalAssignedStudents: readNumber(value, ["totalAssignedStudents"], 0),
    totalAttempted: readNumber(value, ["totalAttempted"], 0),
    totalSubmitted: readNumber(value, ["totalSubmitted"], summary.totalSubmissions),
    pendingEvaluations: readNumber(value, ["pendingEvaluations"], summary.pendingEvaluationCount),
    averageScore: readNumber(value, ["averageScore"], 0),
    passPercentage: readNumber(value, ["passPercentage"], 0),
    highestScore: readNumber(value, ["highestScore"], 0),
    lowestScore: readNumber(value, ["lowestScore"], 0),
    questionWiseDifficulty,
    studentPerformance,
  };
}

export const assessmentMappers = {
  mapAnalyticsSummary,
  mapAssessmentDetail,
  mapAssessmentSummary,
  mapTeacherAnalytics,
  mapAttempt,
  mapQuestion,
  mapQuestionOption,
  mapResult,
  mapSubmissionSummary,
};
