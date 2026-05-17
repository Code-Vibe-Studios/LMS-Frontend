"use client";

import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { ArrowLeft, ChevronLeft, ChevronRight, SendHorizonal } from "lucide-react";

import { AssessmentConfirmDialog } from "@/features/assessments/components/confirm-action-dialog";
import { EvaluationScorePanel } from "@/features/assessments/components/evaluation-score-panel";
import { QuestionNavigator } from "@/features/assessments/components/question-navigator";
import { SubmissionStatusPill } from "@/features/assessments/components/submission-status-pill";
import {
  useFinalizeEvaluationMutation,
  usePublishResultMutation,
  useReleaseResultsMutation,
  useSaveEvaluationMutation,
  useTeacherAssessment,
  useTeacherSubmissionAttempt,
} from "@/features/assessments/hooks/use-assessments";
import { evaluationSchema } from "@/features/assessments/schemas/assessment-schemas";
import { useEvaluationDraftStore } from "@/features/assessments/stores/evaluation-draft-store";
import { isObjectiveQuestion, isSubjectiveQuestion } from "@/features/assessments/utils/assessment-attempts";
import { computeObjectiveCorrectness } from "@/features/assessments/utils/assessment-attempts";
import { formatQuestionType } from "@/features/assessments/utils/assessment-format";
import { FormField } from "@/components/forms/form-field";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { InlineError } from "@/components/ui/inline-error";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/ui/page-header";
import { Textarea } from "@/components/ui/textarea";
import { APP_ROUTES } from "@/lib/constants/routes";

type EvaluationInput = z.input<typeof evaluationSchema>;
type EvaluationOutput = z.output<typeof evaluationSchema>;

export function TeacherAssessmentReviewPage({
  assessmentId,
  attemptId,
}: {
  assessmentId: number;
  attemptId: number;
}) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [confirmAction, setConfirmAction] = useState<"finalize" | "release" | "publish" | null>(null);
  const [notifyStudent, setNotifyStudent] = useState(true);
  const [customMessage, setCustomMessage] = useState("");
  const assessmentQuery = useTeacherAssessment(assessmentId);
  const attemptQuery = useTeacherSubmissionAttempt(assessmentId, attemptId);
  const saveEvaluationMutation = useSaveEvaluationMutation();
  const finalizeEvaluationMutation = useFinalizeEvaluationMutation();
  const releaseResultsMutation = useReleaseResultsMutation();
  const publishResultMutation = usePublishResultMutation();
  const startDraft = useEvaluationDraftStore((state) => state.startDraft);
  const setDraftOverallFeedback = useEvaluationDraftStore((state) => state.setOverallFeedback);
  const upsertQuestionEvaluation = useEvaluationDraftStore((state) => state.upsertQuestionEvaluation);
  const resetDraft = useEvaluationDraftStore((state) => state.resetDraft);

  const form = useForm<EvaluationInput, undefined, EvaluationOutput>({
    resolver: zodResolver(evaluationSchema),
    defaultValues: {
      overallFeedback: "",
      questionEvaluations: [],
    },
    mode: "onChange",
  });

  const attempt = attemptQuery.data;
  const assessment = assessmentQuery.data;

  useEffect(() => {
    if (!attempt) {
      return;
    }

    startDraft(attempt.attemptId);

    form.reset({
      overallFeedback: attempt.overallFeedback ?? "",
      questionEvaluations: attempt.questions.map((question) => {
        const computedCorrectness = isObjectiveQuestion(question) ? computeObjectiveCorrectness(question) : null;
        const computedAwardedMarks =
          question.evaluation?.awardedMarks ??
          (computedCorrectness === null ? 0 : computedCorrectness ? question.marks : 0);

        return {
          questionId: question.id,
          awardedMarks: computedAwardedMarks,
          feedback: question.evaluation?.feedback ?? "",
        };
      }),
    });
  }, [attempt, form, startDraft]);

  useEffect(() => {
    return () => {
      resetDraft();
    };
  }, [resetDraft]);

  const evaluations = form.watch("questionEvaluations");
  const overallFeedback = form.watch("overallFeedback");
  const currentQuestion = attempt?.questions[currentIndex];
  const currentEvaluation = currentQuestion
    ? evaluations.find((evaluation) => evaluation.questionId === currentQuestion.id)
    : undefined;

  useEffect(() => {
    setDraftOverallFeedback(overallFeedback || "");
  }, [overallFeedback, setDraftOverallFeedback]);

  useEffect(() => {
    for (const evaluation of evaluations) {
      upsertQuestionEvaluation({
        questionId: evaluation.questionId,
        awardedMarks: evaluation.awardedMarks,
        feedback: evaluation.feedback,
      });
    }
  }, [evaluations, upsertQuestionEvaluation]);

  const saveCurrentEvaluation = form.handleSubmit(async (values) => {
    await saveEvaluationMutation.mutateAsync({
      assessmentId,
      attemptId,
      payload: {
        overallFeedback: values.overallFeedback || null,
        questionEvaluations: values.questionEvaluations.map((evaluation) => ({
          questionId: evaluation.questionId,
          awardedMarks: evaluation.awardedMarks,
          feedback: evaluation.feedback || null,
        })),
      },
    });
  });

  const handleConfirmAction = async () => {
    if (!confirmAction) {
      return;
    }

    if (confirmAction === "finalize") {
      await saveCurrentEvaluation();
      await finalizeEvaluationMutation.mutateAsync({ assessmentId, attemptId });
    } else if (confirmAction === "publish") {
      await publishResultMutation.mutateAsync({
        assessmentId,
        attemptId,
        payload: {
          notifyStudent,
          customMessage: customMessage.trim() || null,
        },
      });
    } else {
      await releaseResultsMutation.mutateAsync({
        assessmentId,
        payload: {
          notifyStudents: notifyStudent,
          customMessage: customMessage.trim() || null,
        },
      });
    }

    setNotifyStudent(true);
    setCustomMessage("");
    setConfirmAction(null);
  };

  if ((attemptQuery.isLoading && !attempt) || (assessmentQuery.isLoading && !assessment)) {
    return (
      <div className="space-y-6">
        <div className="h-32 animate-pulse rounded-[32px] bg-ink-50" />
        <div className="h-[720px] animate-pulse rounded-[32px] bg-ink-50" />
      </div>
    );
  }

  if (attemptQuery.isError || !attempt) {
    return (
      <Card className="space-y-4">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-ocean-600">Submission review</p>
        <h1 className="font-display text-4xl text-ink-900">Submission unavailable</h1>
        <InlineError message="We couldn't load this student attempt for review." />
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        action={
          <div className="flex flex-wrap gap-3">
            <Link href={APP_ROUTES.teacherAssessmentSubmissions(assessmentId)}>
              <Button type="button" variant="outline">
                <ArrowLeft className="size-4" />
                Back to submissions
              </Button>
            </Link>
            <Button isLoading={saveEvaluationMutation.isPending} type="button" variant="outline" onClick={() => void saveCurrentEvaluation()}>
              Save evaluation
            </Button>
            <Button
              disabled={attempt.evaluationFinalized}
              isLoading={finalizeEvaluationMutation.isPending}
              type="button"
              onClick={() => setConfirmAction("finalize")}
            >
              Finalize evaluation
            </Button>
            <Button
              isLoading={publishResultMutation.isPending}
              type="button"
              variant="secondary"
              onClick={() => setConfirmAction("publish")}
            >
              Publish result
            </Button>
            {assessment?.resultPublishMode === "MANUAL_RELEASE" ? (
              <Button
                isLoading={releaseResultsMutation.isPending}
                type="button"
                variant="secondary"
                onClick={() => setConfirmAction("release")}
              >
                <SendHorizonal className="size-4" />
                Release results
              </Button>
            ) : null}
          </div>
        }
        description="Review the student response question by question, apply subjective scoring, and finalize the attempt when it is ready."
        eyebrow="Teacher workspace"
        title={assessment ? `${assessment.title} review` : "Submission review"}
      />

      <div className="flex flex-wrap items-center gap-3">
        <SubmissionStatusPill status={attempt.status} />
        <span className="text-sm font-medium text-ink-500">Attempt #{attempt.attemptNumber}</span>
      </div>

      <div className="grid gap-6 xl:grid-cols-[280px_minmax(0,1fr)_320px]">
        <div className="space-y-6">
          <QuestionNavigator currentIndex={currentIndex} questions={attempt.questions} onSelect={setCurrentIndex} />
        </div>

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
                {currentQuestion.expectedAnswerGuidance ? (
                  <div className="mt-4 rounded-[24px] border border-ocean-200 bg-ocean-50 px-4 py-4 text-sm leading-6 text-ocean-600">
                    {currentQuestion.expectedAnswerGuidance}
                  </div>
                ) : null}
              </div>

              {currentQuestion.options.length ? (
                <div className="space-y-3">
                  {currentQuestion.options.map((option) => {
                    if (!option.id) {
                      return null;
                    }

                    const isSelected = currentQuestion.response?.selectedOptionIds?.includes(option.id);
                    const isCorrect = option.isCorrect;

                    return (
                      <div
                        className={`rounded-[22px] border px-4 py-4 text-sm ${
                          isSelected && isCorrect
                            ? "border-success-200 bg-success-50 text-success-500"
                            : isSelected
                              ? "border-ocean-200 bg-ocean-50 text-ocean-600"
                              : isCorrect
                                ? "border-success-200 bg-success-50/60 text-success-500"
                                : "border-ink-100 bg-white/75 text-ink-600"
                        }`}
                        key={option.id}
                      >
                        {option.text}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="rounded-[24px] border border-ink-100 bg-white/75 px-5 py-5 text-sm leading-6 text-ink-600 whitespace-pre-wrap">
                  {currentQuestion.response?.textAnswer?.trim() || "No answer submitted."}
                </div>
              )}

              {isObjectiveQuestion(currentQuestion) ? (
                <div
                  className={`rounded-[24px] border px-5 py-4 text-sm leading-6 ${
                    computeObjectiveCorrectness(currentQuestion)
                      ? "border-success-200 bg-success-50 text-success-500"
                      : "border-danger-500/20 bg-danger-50 text-danger-500"
                  }`}
                >
                  {computeObjectiveCorrectness(currentQuestion)
                    ? "Objective answer is correct and full marks are applied."
                    : "Objective answer is incorrect or incomplete."}
                </div>
              ) : null}

              {isSubjectiveQuestion(currentQuestion) ? (
                <div className="grid gap-4 md:grid-cols-2">
                  <FormField label="Awarded marks">
                    <Input
                      max={currentQuestion.marks}
                      min={0}
                      type="number"
                      {...form.register(
                        `questionEvaluations.${evaluations.findIndex((item) => item.questionId === currentQuestion.id)}.awardedMarks`,
                        {
                          valueAsNumber: true,
                        },
                      )}
                    />
                  </FormField>
                  <FormField label="Feedback">
                    <Textarea
                      placeholder="Add feedback for the student."
                      {...form.register(
                        `questionEvaluations.${evaluations.findIndex((item) => item.questionId === currentQuestion.id)}.feedback`,
                      )}
                    />
                  </FormField>
                </div>
              ) : null}

              <div className="flex items-center justify-between border-t border-ink-100 pt-4">
                <Button disabled={currentIndex === 0} type="button" variant="outline" onClick={() => setCurrentIndex((index) => Math.max(index - 1, 0))}>
                  <ChevronLeft className="size-4" />
                  Previous
                </Button>
                <div className="text-sm text-ink-500">
                  {currentEvaluation ? `${currentEvaluation.awardedMarks}/${currentQuestion.marks} marks` : `${currentQuestion.marks} marks`}
                </div>
                <Button
                  disabled={currentIndex === attempt.questions.length - 1}
                  type="button"
                  variant="outline"
                  onClick={() => setCurrentIndex((index) => Math.min(index + 1, attempt.questions.length - 1))}
                >
                  Next
                  <ChevronRight className="size-4" />
                </Button>
              </div>
            </>
          ) : null}
        </Card>

        <div className="space-y-6">
          <EvaluationScorePanel attempt={attempt} />

          <Card className="space-y-4">
            <FormField label="Overall feedback">
              <Textarea placeholder="Share overall feedback for this attempt." {...form.register("overallFeedback")} />
            </FormField>
          </Card>
        </div>
      </div>

      <AssessmentConfirmDialog
        confirmLabel={
          confirmAction === "release"
            ? "Release results"
            : confirmAction === "publish"
              ? "Publish result"
              : "Finalize evaluation"
        }
        description={
          confirmAction === "release"
            ? "Released results become visible to eligible students, and result notifications are emailed."
            : confirmAction === "publish"
              ? "This publishes result visibility for this student attempt."
            : "Finalizing locks the evaluation so the attempt is ready for result publication."
        }
        isLoading={
          finalizeEvaluationMutation.isPending ||
          releaseResultsMutation.isPending ||
          publishResultMutation.isPending ||
          saveEvaluationMutation.isPending
        }
        open={Boolean(confirmAction)}
        title={
          confirmAction === "release"
            ? "Release results now?"
            : confirmAction === "publish"
              ? "Publish result for this attempt?"
              : "Finalize this evaluation?"
        }
        onClose={() => setConfirmAction(null)}
        onConfirm={handleConfirmAction}
      >
        {confirmAction === "release" || confirmAction === "publish" ? (
          <div className="space-y-3 rounded-[24px] border border-ink-100 bg-white/70 p-4">
            <label className="flex items-center gap-3 text-sm font-medium text-ink-700">
              <input
                checked={notifyStudent}
                className="size-4"
                type="checkbox"
                onChange={(event) => setNotifyStudent(event.target.checked)}
              />
              {confirmAction === "release"
                ? "Notify all students by email when results are published"
                : "Notify student by email when result is published"}
            </label>
            <Textarea
              placeholder="Optional custom email message"
              value={customMessage}
              onChange={(event) => setCustomMessage(event.target.value)}
            />
          </div>
        ) : null}
      </AssessmentConfirmDialog>
    </div>
  );
}
