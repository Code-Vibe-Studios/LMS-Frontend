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
  const attemptRef = useRef<AssessmentAttempt | null>(null);
  const saveTimeoutRef = useRef<number | null>(null);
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
  }, [attemptSource]);

  useEffect(() => {
    return () => {
      if (saveTimeoutRef.current) {
        window.clearTimeout(saveTimeoutRef.current);
      }
    };
  }, []);

  const unansweredRequired = useMemo(
    () => (localAttempt ? countUnansweredRequiredQuestions(localAttempt.questions) : 0),
    [localAttempt],
  );
  const currentQuestion = localAttempt?.questions[currentIndex] ?? null;

  const queueAutosave = (questionId: string) => {
    if (saveTimeoutRef.current) {
      window.clearTimeout(saveTimeoutRef.current);
    }

    const draftAttempt = attemptRef.current;

    if (!draftAttempt || draftAttempt.autosaveSupported === false || draftAttempt.status !== "IN_PROGRESS") {
      return;
    }

    setAutosaveState("saving");
    saveTimeoutRef.current = window.setTimeout(async () => {
      const liveAttempt = attemptRef.current;
      const liveQuestion = liveAttempt?.questions.find((question) => question.id === questionId);

      if (!liveAttempt || !liveQuestion) {
        return;
      }

      try {
        const savedAttempt = await saveAnswerMutation.mutateAsync({
          assessmentId: liveAttempt.assessmentId,
          attemptId: liveAttempt.attemptId,
          payload: {
            questionId,
            selectedOptionIds: liveQuestion.response?.selectedOptionIds,
            textAnswer: liveQuestion.response?.textAnswer ?? null,
            booleanAnswer: liveQuestion.response?.booleanAnswer,
          },
        });

        attemptRef.current = savedAttempt;
        setLocalAttempt(savedAttempt);
        setAutosaveState("saved");
      } catch {
        setAutosaveState("error");
      }
    }, 700);
  };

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
      await submitAttemptMutation.mutateAsync({
        assessmentId: localAttempt.assessmentId,
        attemptId: localAttempt.attemptId,
      });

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
          description="Start the assessment when you are ready. If you already started elsewhere, refresh this page after the backend restores the active attempt."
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
