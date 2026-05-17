import type { EmailNotificationStatus as BaseEmailNotificationStatus, WithEmailNotificationStatus } from "@/lib/api/email-notifications";

export type AssessmentStatus = "DRAFT" | "PUBLISHED" | "CLOSED" | "ARCHIVED";
export type AssessmentType = "PRACTICE" | "QUIZ" | "EXAM" | "GRADED";
export type ResultPublishMode = "IMMEDIATE" | "AFTER_EVALUATION" | "MANUAL_RELEASE";
export type QuestionType = "SINGLE_CHOICE" | "MULTIPLE_CHOICE" | "TRUE_FALSE" | "SHORT_ANSWER" | "LONG_ANSWER";
export type SubmissionStatus =
  | "NOT_STARTED"
  | "IN_PROGRESS"
  | "SUBMITTED"
  | "AUTO_EVALUATED"
  | "PENDING_EVALUATION"
  | "MANUAL_EVALUATION_PENDING"
  | "EVALUATED"
  | "RESULT_RELEASED"
  | "RESULT_PUBLISHED"
  | "EXPIRED";
export type AttemptStatus = SubmissionStatus;

export interface EmailNotificationRequest {
  notifyStudents?: boolean;
  notifyStudent?: boolean;
  notifyEvaluators?: boolean;
  customMessage?: string | null;
}

export interface EmailNotificationStatus extends BaseEmailNotificationStatus {}

export interface AssessmentCourseSummary {
  id: number;
  title: string;
  category?: string | null;
}

export interface AssessmentBatchSummary {
  id: number;
  name: string;
  courseId?: number | null;
  courseTitle?: string | null;
}

export interface AssessmentTeacherSummary {
  id: number;
  fullName: string;
  email?: string | null;
}

export interface AssessmentQuestionOption {
  id?: string;
  text: string;
  isCorrect: boolean;
  orderIndex: number;
}

export interface AssessmentQuestion {
  id: string;
  questionText: string;
  type: QuestionType;
  marks: number;
  negativeMarks?: number;
  required: boolean;
  orderIndex?: number;
  options: AssessmentQuestionOption[];
  explanation?: string;
  expectedAnswerGuidance?: string;
}

export interface AssessmentSummary extends WithEmailNotificationStatus {
  id: number;
  title: string;
  description?: string | null;
  instructions?: string | null;
  type: AssessmentType;
  status: AssessmentStatus;
  resultPublishMode: ResultPublishMode;
  course: AssessmentCourseSummary;
  batch: AssessmentBatchSummary;
  teacher?: AssessmentTeacherSummary | null;
  startAt: string;
  endAt: string;
  durationMinutes: number;
  totalMarks: number;
  passMarks: number;
  maxAttempts: number;
  allowLateSubmission: boolean;
  shuffleQuestions: boolean;
  questionCount: number;
  submissionCount: number;
  pendingEvaluationCount: number;
  attemptsUsed?: number | null;
  attemptsLeft?: number | null;
  studentState?: SubmissionStatus | null;
  resultAvailable?: boolean;
  currentAttemptId?: number | null;
  canEdit?: boolean;
  canPublish?: boolean;
  canClose?: boolean;
  canArchive?: boolean;
  canDuplicate?: boolean;
  canViewAnalytics?: boolean;
  canEvaluate?: boolean;
  canViewSubmissions?: boolean;
  canStartAttempt?: boolean;
  canContinueAttempt?: boolean;
  canViewResult?: boolean;
  immutableAfterPublish?: boolean;
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
  closedAt?: string | null;
}

export interface AssessmentDetail extends AssessmentSummary {
  questions: AssessmentQuestion[];
  lifecycleMessage?: string | null;
  resultReleasedAt?: string | null;
  currentAttempt?: AssessmentAttempt | null;
  latestResult?: AssessmentResult | null;
}

export interface AssessmentQuestionEvaluation {
  questionId: string;
  awardedMarks?: number | null;
  feedback?: string | null;
  isCorrect?: boolean | null;
}

export interface AssessmentQuestionResponse {
  questionId: string;
  selectedOptionIds?: string[];
  textAnswer?: string | null;
  booleanAnswer?: boolean | null;
  markedForReview?: boolean;
  savedAt?: string | null;
}

export interface AssessmentAttemptQuestion extends AssessmentQuestion {
  response?: AssessmentQuestionResponse | null;
  evaluation?: AssessmentQuestionEvaluation | null;
}

export interface AssessmentAttempt extends WithEmailNotificationStatus {
  attemptId: number;
  assessmentId: number;
  attemptNumber: number;
  studentId?: number | null;
  studentName?: string | null;
  studentEmail?: string | null;
  status: SubmissionStatus;
  startedAt?: string | null;
  submittedAt?: string | null;
  expiresAt?: string | null;
  remainingSeconds?: number | null;
  totalMarks: number;
  awardedMarks?: number | null;
  overallFeedback?: string | null;
  percentage?: number | null;
  passed?: boolean | null;
  pendingSubjectiveCount?: number | null;
  resultReleased?: boolean;
  autosaveSupported?: boolean;
  evaluationFinalized?: boolean;
  connected?: boolean;
  questions: AssessmentAttemptQuestion[];
}

export interface AssessmentSubmissionSummary {
  attemptId: number;
  assessmentId: number;
  attemptNumber: number;
  studentId?: number | null;
  studentName: string;
  studentEmail?: string | null;
  status: SubmissionStatus;
  startedAt?: string | null;
  submittedAt?: string | null;
  evaluatedAt?: string | null;
  totalMarks: number;
  awardedMarks?: number | null;
  percentage?: number | null;
  pendingSubjectiveCount?: number | null;
  resultReleased?: boolean;
}

export interface AssessmentQuestionResult {
  questionId: string;
  questionText: string;
  type: QuestionType;
  marks: number;
  awardedMarks: number;
  feedback?: string | null;
  isCorrect?: boolean | null;
  selectedOptionIds?: string[];
  correctOptionIds?: string[];
  textAnswer?: string | null;
}

export interface AssessmentResult {
  attemptId: number;
  assessmentId: number;
  assessmentTitle: string;
  obtainedMarks: number;
  totalMarks: number;
  percentage: number;
  passed: boolean;
  feedback?: string | null;
  resultReleasedAt?: string | null;
  evaluationPending?: boolean;
  grade?: string | null;
  submittedAt?: string | null;
  timeTakenSeconds?: number | null;
  canViewAnswerKey?: boolean;
  questionResults: AssessmentQuestionResult[];
}

export interface AssessmentAnalyticsSummary {
  totalAssessments: number;
  publishedAssessments: number;
  activeAssessments: number;
  pendingEvaluationCount: number;
  evaluatedCount: number;
  totalSubmissions: number;
  passCount: number;
  failCount: number;
  averageScore?: number | null;
}

export interface AssessmentQuestionDifficulty {
  questionId: string;
  questionText: string;
  type: QuestionType;
  totalAttempts: number;
  correctCount: number;
  incorrectCount: number;
  skippedCount: number;
  averageScore: number;
  difficultyScore: number;
}

export interface AssessmentStudentPerformance {
  attemptId: number;
  studentId?: number | null;
  studentName: string;
  studentEmail?: string | null;
  status: SubmissionStatus;
  submittedAt?: string | null;
  score?: number | null;
  totalMarks: number;
  percentage?: number | null;
  passed?: boolean | null;
}

export interface AssessmentAnalytics extends AssessmentAnalyticsSummary {
  assessmentId: number;
  totalAssignedStudents: number;
  totalAttempted: number;
  totalSubmitted: number;
  pendingEvaluations: number;
  averageScore: number;
  passPercentage: number;
  highestScore: number;
  lowestScore: number;
  questionWiseDifficulty: AssessmentQuestionDifficulty[];
  studentPerformance: AssessmentStudentPerformance[];
}

export interface TeacherAssessmentFilters {
  page?: number;
  pageSize?: number;
  search?: string;
  status?: AssessmentStatus | "ALL";
  type?: AssessmentType | "ALL";
  courseId?: string;
  batchId?: string;
  dateFrom?: string;
  dateTo?: string;
}

export interface TeacherSubmissionFilters {
  page?: number;
  pageSize?: number;
  status?:
    | Extract<
        SubmissionStatus,
        | "SUBMITTED"
        | "AUTO_EVALUATED"
        | "PENDING_EVALUATION"
        | "MANUAL_EVALUATION_PENDING"
        | "EVALUATED"
        | "RESULT_RELEASED"
        | "RESULT_PUBLISHED"
      >
    | "ALL";
  search?: string;
}

export interface StudentAssessmentFilters {
  page?: number;
  pageSize?: number;
  search?: string;
  status?: AssessmentStatus | "ALL";
  courseId?: string;
  batchId?: string;
  dateFrom?: string;
  dateTo?: string;
}

export interface InstituteAssessmentFilters {
  page?: number;
  pageSize?: number;
  search?: string;
  status?: AssessmentStatus | "ALL";
  type?: AssessmentType | "ALL";
  courseId?: string;
  batchId?: string;
  teacherId?: string;
  dateFrom?: string;
  dateTo?: string;
}

export interface QuestionEditorValues {
  id?: string;
  questionText: string;
  type: QuestionType;
  marks: number;
  negativeMarks: number;
  required: boolean;
  options: AssessmentQuestionOption[];
  explanation?: string;
  expectedAnswerGuidance?: string;
  orderIndex?: number;
}

export interface AssessmentFormValues {
  title: string;
  description: string;
  instructions: string;
  courseId: string;
  batchId: string;
  type: AssessmentType;
  startAt: string;
  endAt: string;
  durationMinutes: number;
  totalMarks: number;
  passMarks: number;
  maxAttempts: number;
  allowLateSubmission: boolean;
  shuffleQuestions: boolean;
  shuffleOptions: boolean;
  resultPublishMode: ResultPublishMode;
  notifyStudentsByEmail: boolean;
  emailCustomMessage: string;
  questions: QuestionEditorValues[];
}

export interface AssessmentUpsertPayload {
  title: string;
  description?: string | null;
  instructions?: string | null;
  courseId: number;
  batchId: number;
  type: AssessmentType;
  startAt: string;
  endAt: string;
  durationMinutes: number;
  totalMarks: number;
  passMarks: number;
  maxAttempts: number;
  allowLateSubmission: boolean;
  shuffleQuestions: boolean;
  shuffleOptions?: boolean;
  resultPublishMode: ResultPublishMode;
  notifyStudents?: boolean;
  customMessage?: string | null;
  questions: Array<{
    id?: string | null;
    questionText: string;
    type: QuestionType;
    marks: number;
    negativeMarks?: number;
    required: boolean;
    orderIndex: number;
    options?: Array<{
      id?: string | null;
      text: string;
      isCorrect: boolean;
      orderIndex: number;
    }>;
    explanation?: string | null;
    expectedAnswerGuidance?: string | null;
  }>;
}

export interface SaveAttemptAnswerPayload {
  questionId: string;
  selectedOptionIds?: string[];
  textAnswer?: string | null;
  booleanAnswer?: boolean | null;
  markedForReview?: boolean;
}

export interface EvaluateAttemptPayload {
  overallFeedback?: string | null;
  notifyStudent?: boolean;
  customMessage?: string | null;
  questionEvaluations: Array<{
    questionId: string;
    awardedMarks: number;
    feedback?: string | null;
  }>;
}

export interface PublishAssessmentPayload extends EmailNotificationRequest {}

export interface CloseAssessmentPayload extends EmailNotificationRequest {}

export interface PublishResultPayload extends EmailNotificationRequest {}

export interface BulkPublishResultsPayload extends EmailNotificationRequest {}
