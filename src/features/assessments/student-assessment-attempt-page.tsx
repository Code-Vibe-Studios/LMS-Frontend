"use client";

import { isAxiosError } from "axios";
import Link from "next/link";
import { startTransition, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ChevronLeft, ChevronRight, Play, Save, SendHorizonal } from "lucide-react";

import { AssessmentConfirmDialog } from "@/features/assessments/components/confirm-action-dialog";
import { AttemptTimer } from "@/features/assessments/components/attempt-timer";
import { QuestionNavigator } from "@/features/assessments/components/question-navigator";
import {
  useSaveStudentAnswerMutation,
  useStartAssessmentAttemptMutation,
  useStudentAssessment,
  useStudentCurrentAttempt,
  useSubmitAssessmentAttemptMutation,
} from "@/features/assessments/hooks/use-assessments";
import {
  useAttemptSessionStore,
} from "@/features/assessments/stores/attempt-session-store";
import { useAutosaveQueueStore } from "@/features/assessments/stores/autosave-queue-store";
import { useAttemptTimerStore } from "@/features/assessments/stores/timer-store";
import { countUnansweredRequiredQuestions } from "@/features/assessments/utils/assessment-attempts";
import type { AssessmentAttempt, AssessmentAttemptQuestion } from "@/features/assessments/types/assessment";
import { formatQuestionType } from "@/features/assessments/utils/assessment-format";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { InlineError } from "@/components/ui/inline-error";
import { PageHeader } from "@/components/ui/page-header";
import { Textarea } from "@/components/ui/textarea";
import { APP_ROUTES } from "@/lib/constants/routes";

type AutosaveState = "idle" | "saving" | "saved" | "error";

function mapTrueFalseSelection(question: AssessmentAttemptQuestion, selectedOptionId: string) {
  const matchedOption = question.options.find((option) => option.id === selectedOptionId);
  const label = matchedOption?.text.toLowerCase();

  return label === "true" ? true : label === "false" ? false : undefined;
}

export function StudentAssessmentAttemptPage({ assessmentId }: { assessmentId: number }) {
  const router = useRouter();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showSubmitDialog, setShowSubmitDialog] = useState(false);
  const [autosaveState, setAutosaveState] = useState<AutosaveState>("idle");
  const [localAttempt, setLocalAttempt] = useState<AssessmentAttempt | null>(null);
  const [isOnline, setIsOnline] = useState(true);
  const setAttemptSession = useAttemptSessionStore((state) => state.setSession);
  const setAttemptOffline = useAttemptSessionStore((state) => state.setOffline);
  const setCurrentQuestionIndex = useAttemptSessionStore((state) => state.setCurrentQuestionIndex);
  const clearAttemptSession = useAttemptSessionStore((state) => state.clearSession);
  const enqueueAutosave = useAutosaveQueueStore((state) => state.enqueue);
  const dequeueAutosave = useAutosaveQueueStore((state) => state.dequeue);
  const clearAutosaveQueue = useAutosaveQueueStore((state) => state.clear);
  const setTimer = useAttemptTimerStore((state) => state.setTimer);
  const clearTimer = useAttemptTimerStore((state) => state.clearTimer);
  const attemptRef = useRef<AssessmentAttempt | null>(null);
  const saveTimeoutRef = useRef<number | null>(null);
  const autosaveIntervalRef = useRef<number | null>(null);
  const dirtyQuestionIdsRef = useRef<Set<string>>(new Set());
  const submitGuardRef = useRef(false);

  const assessmentQuery = useStudentAssessment(assessmentId);
  const currentAttemptQuery = useStudentCurrentAttempt(assessmentId, true);
  const startAttemptMutation = useStartAssessmentAttemptMutation();
  const saveAnswerMutation = useSaveStudentAnswerMutation({ silent: true });
  const submitAttemptMutation = useSubmitAssessmentAttemptMutation();

  const currentAttemptMissing =
    currentAttemptQuery.isError && isAxiosError(currentAttemptQuery.error) && currentAttemptQuery.error.response?.status === 404;
  const attemptSource = currentAttemptQuery.data ?? assessmentQuery.data?.currentAttempt ?? null;

  useEffect(() => {
    if (!attemptSource) {
      return;
    }

    attemptRef.current = attemptSource;
    setLocalAttempt(attemptSource);
    setAttemptSession({ assessmentId: attemptSource.assessmentId, attemptId: attemptSource.attemptId });
    setTimer({ expiresAt: attemptSource.expiresAt, remainingSeconds: attemptSource.remainingSeconds });
  }, [attemptSource, setAttemptSession, setTimer]);

  useEffect(() => {
    return () => {
      if (saveTimeoutRef.current) {
        window.clearTimeout(saveTimeoutRef.current);
      }
      if (autosaveIntervalRef.current) {
        window.clearInterval(autosaveIntervalRef.current);
      }
      clearAttemptSession();
      clearTimer();
      clearAutosaveQueue();
    };
  }, [clearAttemptSession, clearAutosaveQueue, clearTimer]);

  useEffect(() => {
    setIsOnline(typeof navigator !== "undefined" ? navigator.onLine : true);

    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  useEffect(() => {
    setAttemptOffline(!isOnline || localAttempt?.connected === false);
  }, [isOnline, localAttempt?.connected, setAttemptOffline]);

  useEffect(() => {
    setCurrentQuestionIndex(currentIndex);
  }, [currentIndex, setCurrentQuestionIndex]);

  useEffect(() => {
    const attempt = localAttempt;

    if (!attempt || attempt.status !== "IN_PROGRESS") {
      return;
    }

    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };

    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [localAttempt]);

  const unansweredRequired = useMemo(
    () => (localAttempt ? countUnansweredRequiredQuestions(localAttempt.questions) : 0),
    [localAttempt],
  );
  const currentQuestion = localAttempt?.questions[currentIndex] ?? null;

  const persistQuestionResponse = async (questionId: string) => {
    const draftAttempt = attemptRef.current;

    if (!draftAttempt || draftAttempt.autosaveSupported === false || draftAttempt.status !== "IN_PROGRESS") {
      dirtyQuestionIdsRef.current.delete(questionId);
      return;
    }

    const liveQuestion = draftAttempt.questions.find((question) => question.id === questionId);

    if (!liveQuestion) {
      return;
    }

    try {
      const savedAttempt = await saveAnswerMutation.mutateAsync({
        assessmentId: draftAttempt.assessmentId,
        attemptId: draftAttempt.attemptId,
        payload: {
          questionId,
          selectedOptionIds: liveQuestion.response?.selectedOptionIds,
          textAnswer: liveQuestion.response?.textAnswer ?? null,
          booleanAnswer: liveQuestion.response?.booleanAnswer,
          markedForReview: liveQuestion.response?.markedForReview ?? false,
        },
      });

      attemptRef.current = savedAttempt;
      setLocalAttempt(savedAttempt);
      dirtyQuestionIdsRef.current.delete(questionId);
      dequeueAutosave(questionId);
      setAutosaveState("saved");
    } catch {
      setAutosaveState("error");
    }
  };

  const queueAutosave = (questionId: string) => {
    if (saveTimeoutRef.current) {
      window.clearTimeout(saveTimeoutRef.current);
    }

    dirtyQuestionIdsRef.current.add(questionId);
    enqueueAutosave(questionId);
    setAutosaveState("saving");
    saveTimeoutRef.current = window.setTimeout(() => {
      void persistQuestionResponse(questionId);
    }, 700);
  };

  useEffect(() => {
    if (!localAttempt || localAttempt.status !== "IN_PROGRESS") {
      if (autosaveIntervalRef.current) {
        window.clearInterval(autosaveIntervalRef.current);
      }
      return;
    }

    autosaveIntervalRef.current = window.setInterval(() => {
      const dirtyIds = Array.from(dirtyQuestionIdsRef.current);

      if (!dirtyIds.length) {
        return;
      }

      setAutosaveState("saving");
      void Promise.all(dirtyIds.map((questionId) => persistQuestionResponse(questionId))).catch(() => {
        setAutosaveState("error");
      });
    }, 15000);

    return () => {
      if (autosaveIntervalRef.current) {
        window.clearInterval(autosaveIntervalRef.current);
      }
    };
  }, [localAttempt]);

  const updateQuestion = (questionId: string, updater: (question: AssessmentAttemptQuestion) => AssessmentAttemptQuestion) => {
    const currentAttempt = attemptRef.current;

    if (!currentAttempt) {
      return;
    }

    const nextAttempt = {
      ...currentAttempt,
      questions: currentAttempt.questions.map((question) =>
        question.id === questionId ? updater(question) : question,
      ),
    };

    attemptRef.current = nextAttempt;
    setLocalAttempt(nextAttempt);
    queueAutosave(questionId);
  };

  const handleSubmitAttempt = async () => {
    if (!localAttempt || submitGuardRef.current) {
      return;
    }

    submitGuardRef.current = true;

    try {
      const dirtyIds = Array.from(dirtyQuestionIdsRef.current);

      if (dirtyIds.length) {
        setAutosaveState("saving");
        await Promise.all(dirtyIds.map((questionId) => persistQuestionResponse(questionId)));
      }

      await submitAttemptMutation.mutateAsync({
        assessmentId: localAttempt.assessmentId,
        attemptId: localAttempt.attemptId,
      });
      clearAutosaveQueue();

      startTransition(() => {
        router.push(APP_ROUTES.studentAssessmentSubmitted(assessmentId));
      });
    } finally {
      submitGuardRef.current = false;
    }
  };

  if ((assessmentQuery.isLoading && !assessmentQuery.data) || (currentAttemptQuery.isLoading && !attemptSource && !currentAttemptMissing)) {
    return (
      <div className="space-y-6">
        <div className="h-32 animate-pulse rounded-[32px] bg-ink-50" />
        <div className="h-[720px] animate-pulse rounded-[32px] bg-ink-50" />
      </div>
    );
  }

  if (assessmentQuery.isError || !assessmentQuery.data) {
    return (
      <Card className="space-y-4">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-ocean-600">Student assessment</p>
        <h1 className="font-display text-4xl text-ink-900">Assessment unavailable</h1>
        <InlineError message="We couldn't load the assessment attempt workspace." />
      </Card>
    );
  }

  if (!localAttempt) {
    return (
      <div className="space-y-6">
        <PageHeader
          action={
            <Link href={APP_ROUTES.studentAssessmentDetail(assessmentId)}>
              <Button type="button" variant="outline">
                <ArrowLeft className="size-4" />
                Back to details
              </Button>
            </Link>
          }
          description="Start the assessment when you are ready. If you already started elsewhere, refresh this page to continue your active attempt."
          eyebrow="Student workspace"
          title={assessmentQuery.data.title}
        />

        <Card className="space-y-4">
          {assessmentQuery.data.canStartAttempt ? (
            <>
              <p className="text-sm leading-6 text-ink-500">
                No active attempt is loaded right now. You can start a new attempt when you are ready.
              </p>
              <Button
                isLoading={startAttemptMutation.isPending}
                type="button"
                onClick={async () => {
                  const attempt = await startAttemptMutation.mutateAsync(assessmentId);
                  attemptRef.current = attempt;
                  setLocalAttempt(attempt);
                }}
              >
                <Play className="size-4" />
                Start assessment
              </Button>
            </>
          ) : (
            <InlineError message="This assessment cannot be started right now. Check the schedule window or your attempt eligibility." />
          )}
        </Card>
      </div>
    );
  }

  if (localAttempt.status !== "IN_PROGRESS") {
    return (
      <Card className="space-y-4">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-ocean-600">Attempt status</p>
        <h1 className="font-display text-4xl text-ink-900">This attempt is no longer active</h1>
        <p className="text-sm leading-6 text-ink-500">
          The current attempt has status {localAttempt.status.replaceAll("_", " ").toLowerCase()}.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link href={APP_ROUTES.studentAssessmentSubmitted(assessmentId)}>
            <Button type="button" variant="outline">
              View submission
            </Button>
          </Link>
          {assessmentQuery.data.canViewResult || assessmentQuery.data.resultAvailable ? (
            <Link href={APP_ROUTES.studentAssessmentResult(assessmentId)}>
              <Button type="button">View result</Button>
            </Link>
          ) : null}
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        action={
          <div className="flex flex-wrap items-center gap-3">
            <AttemptTimer expiresAt={localAttempt.expiresAt} remainingSeconds={localAttempt.remainingSeconds} onExpire={() => void handleSubmitAttempt()} />
            <div
              className={`rounded-full px-4 py-2 text-sm font-semibold ${
                isOnline && localAttempt.connected !== false ? "bg-success-50 text-success-500" : "bg-danger-50 text-danger-500"
              }`}
            >
              {isOnline && localAttempt.connected !== false ? "Connected" : "Offline mode"}
            </div>
            <div
              className={`rounded-full px-4 py-2 text-sm font-semibold ${
                autosaveState === "error"
                  ? "bg-danger-50 text-danger-500"
                  : autosaveState === "saved"
                    ? "bg-success-50 text-success-500"
                    : "bg-ocean-50 text-ocean-600"
              }`}
            >
              {autosaveState === "saving"
                ? "Saving..."
                : autosaveState === "saved"
                  ? "All changes saved"
                : autosaveState === "error"
                    ? "Autosave failed"
                    : "Autosave ready"}
            </div>
          </div>
        }
        description="Answer each question carefully. Responses are saved automatically while your attempt remains active."
        eyebrow="Student workspace"
        title={assessmentQuery.data.title}
      />

      <div className="grid gap-6 xl:grid-cols-[280px_minmax(0,1fr)]">
        <QuestionNavigator currentIndex={currentIndex} questions={localAttempt.questions} onSelect={setCurrentIndex} />

        <Card className="space-y-5">
          {currentQuestion ? (
            <>
              <div className="flex flex-wrap items-center gap-3">
                <span className="rounded-full bg-ocean-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-ocean-600">
                  Question {currentIndex + 1}
                </span>
                <span className="text-sm font-medium text-ink-500">{formatQuestionType(currentQuestion.type)}</span>
                <span className="text-sm font-medium text-ink-500">{currentQuestion.marks} marks</span>
              </div>

              <div>
                <h2 className="text-2xl font-semibold text-ink-900">{currentQuestion.questionText}</h2>
                {currentQuestion.required ? (
                  <p className="mt-2 text-sm font-medium text-danger-500">This question is required.</p>
                ) : null}
              </div>

              <div className="flex justify-end">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() =>
                    updateQuestion(currentQuestion.id, (question) => ({
                      ...question,
                      response: {
                        questionId: question.id,
                        selectedOptionIds: question.response?.selectedOptionIds ?? [],
                        textAnswer: question.response?.textAnswer ?? null,
                        booleanAnswer: question.response?.booleanAnswer ?? null,
                        markedForReview: !(question.response?.markedForReview ?? false),
                        savedAt: question.response?.savedAt ?? null,
                      },
                    }))
                  }
                >
                  {currentQuestion.response?.markedForReview ? "Unmark review" : "Mark for review"}
                </Button>
              </div>

              {currentQuestion.type === "SINGLE_CHOICE" || currentQuestion.type === "TRUE_FALSE" ? (
                <div className="space-y-3">
                  {currentQuestion.options.map((option) => {
                    if (!option.id) {
                      return null;
                    }

                    const optionId = option.id;
                    const checked = currentQuestion.response?.selectedOptionIds?.includes(option.id);

                    return (
                      <label className="flex cursor-pointer items-center gap-3 rounded-[24px] border border-ink-100 bg-white/75 px-4 py-4 text-sm text-ink-700" key={option.id}>
                        <input
                          checked={Boolean(checked)}
                          name={currentQuestion.id}
                          type="radio"
                          onChange={() =>
                            updateQuestion(currentQuestion.id, (question) => ({
                              ...question,
                              response: {
                                questionId: question.id,
                                selectedOptionIds: [optionId],
                                textAnswer: null,
                                booleanAnswer:
                                  question.type === "TRUE_FALSE" ? mapTrueFalseSelection(question, optionId) ?? null : null,
                                markedForReview: question.response?.markedForReview ?? false,
                                savedAt: question.response?.savedAt ?? null,
                              },
                            }))
                          }
                        />
                        <span>{option.text}</span>
                      </label>
                    );
                  })}
                </div>
              ) : null}

              {currentQuestion.type === "MULTIPLE_CHOICE" ? (
                <div className="space-y-3">
                  {currentQuestion.options.map((option) => {
                    if (!option.id) {
                      return null;
                    }

                    const optionId = option.id;
                    const checked = currentQuestion.response?.selectedOptionIds?.includes(optionId) ?? false;

                    return (
                      <label className="flex cursor-pointer items-center gap-3 rounded-[24px] border border-ink-100 bg-white/75 px-4 py-4 text-sm text-ink-700" key={option.id}>
                        <input
                          checked={checked}
                          type="checkbox"
                          onChange={(event) =>
                            updateQuestion(currentQuestion.id, (question) => {
                              const selectedOptionIds = new Set(question.response?.selectedOptionIds ?? []);

                              if (event.target.checked) {
                                selectedOptionIds.add(optionId);
                              } else {
                                selectedOptionIds.delete(optionId);
                              }

                              return {
                                ...question,
                                response: {
                                  questionId: question.id,
                                  selectedOptionIds: Array.from(selectedOptionIds),
                                  textAnswer: null,
                                  booleanAnswer: null,
                                  markedForReview: question.response?.markedForReview ?? false,
                                  savedAt: question.response?.savedAt ?? null,
                                },
                              };
                            })
                          }
                        />
                        <span>{option.text}</span>
                      </label>
                    );
                  })}
                </div>
              ) : null}

              {currentQuestion.type === "SHORT_ANSWER" || currentQuestion.type === "LONG_ANSWER" ? (
                <Textarea
                  className={currentQuestion.type === "LONG_ANSWER" ? "min-h-56" : "min-h-32"}
                  placeholder="Type your answer here."
                  value={currentQuestion.response?.textAnswer ?? ""}
                  onChange={(event) =>
                    updateQuestion(currentQuestion.id, (question) => ({
                      ...question,
                      response: {
                        questionId: question.id,
                        selectedOptionIds: [],
                        textAnswer: event.target.value,
                        booleanAnswer: null,
                        markedForReview: question.response?.markedForReview ?? false,
                        savedAt: question.response?.savedAt ?? null,
                      },
                    }))
                  }
                />
              ) : null}

              <div className="flex flex-col gap-3 border-t border-ink-100 pt-4 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex gap-3">
                  <Button
                    disabled={currentIndex === 0}
                    type="button"
                    variant="outline"
                    onClick={() => setCurrentIndex((index) => Math.max(index - 1, 0))}
                  >
                    <ChevronLeft className="size-4" />
                    Previous
                  </Button>
                  <Button
                    disabled={currentIndex === localAttempt.questions.length - 1}
                    type="button"
                    variant="outline"
                    onClick={() => setCurrentIndex((index) => Math.min(index + 1, localAttempt.questions.length - 1))}
                  >
                    Next
                    <ChevronRight className="size-4" />
                  </Button>
                </div>

                <div className="flex flex-wrap gap-3">
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => {
                      if (currentQuestion) {
                        queueAutosave(currentQuestion.id);
                      }
                    }}
                  >
                    <Save className="size-4" />
                    Save now
                  </Button>
                  <Button type="button" onClick={() => setShowSubmitDialog(true)}>
                    <SendHorizonal className="size-4" />
                    Submit assessment
                  </Button>
                </div>
              </div>
            </>
          ) : null}
        </Card>
      </div>

      <AssessmentConfirmDialog
        confirmLabel="Submit assessment"
        description={
          unansweredRequired > 0
            ? `${unansweredRequired} required question${unansweredRequired === 1 ? "" : "s"} still appear unanswered. You can submit anyway if you are done.`
            : "This will finalize your attempt and stop further editing."
        }
        isLoading={submitAttemptMutation.isPending}
        open={showSubmitDialog}
        title="Submit this assessment?"
        onClose={() => setShowSubmitDialog(false)}
        onConfirm={async () => {
          await handleSubmitAttempt();
          setShowSubmitDialog(false);
        }}
      />
    </div>
  );
}
