import type {
  AssessmentAttemptQuestion,
  AssessmentQuestion,
  AssessmentQuestionEvaluation,
  EvaluateAttemptPayload,
} from "@/features/assessments/types/assessment";

export function questionHasResponse(question: AssessmentAttemptQuestion) {
  const response = question.response;

  if (!response) {
    return false;
  }

  if (response.textAnswer?.trim()) {
    return true;
  }

  if (response.selectedOptionIds?.length) {
    return true;
  }

  return typeof response.booleanAnswer === "boolean";
}

export function countUnansweredRequiredQuestions(questions: AssessmentAttemptQuestion[]) {
  return questions.filter((question) => question.required && !questionHasResponse(question)).length;
}

export function isObjectiveQuestion(question: AssessmentQuestion | AssessmentAttemptQuestion) {
  return (
    question.type === "SINGLE_CHOICE" ||
    question.type === "MULTIPLE_CHOICE" ||
    question.type === "TRUE_FALSE"
  );
}

export function isSubjectiveQuestion(question: AssessmentQuestion | AssessmentAttemptQuestion) {
  return question.type === "SHORT_ANSWER" || question.type === "LONG_ANSWER";
}

export function computeObjectiveCorrectness(question: AssessmentAttemptQuestion) {
  if (!isObjectiveQuestion(question)) {
    return null;
  }

  const selected = [...(question.response?.selectedOptionIds ?? [])].sort();
  const correct = question.options
    .filter((option) => option.isCorrect && Boolean(option.id))
    .map((option) => option.id as string)
    .sort();

  if (question.type === "TRUE_FALSE" && !selected.length && typeof question.response?.booleanAnswer === "boolean") {
    const matchedOption = question.options.find((option) =>
      question.response?.booleanAnswer ? option.text.toLowerCase() === "true" : option.text.toLowerCase() === "false",
    );

    if (matchedOption?.id) {
      selected.push(matchedOption.id);
    }
  }

  if (!selected.length) {
    return false;
  }

  return selected.length === correct.length && selected.every((value, index) => value === correct[index]);
}

export function buildEvaluationPayload(
  questions: AssessmentAttemptQuestion[],
  evaluationMap: Record<string, AssessmentQuestionEvaluation>,
  overallFeedback?: string,
): EvaluateAttemptPayload {
  return {
    overallFeedback: overallFeedback?.trim() || null,
    questionEvaluations: questions.map((question) => {
      const existingEvaluation = evaluationMap[question.id];

      if (isObjectiveQuestion(question)) {
        const isCorrect =
          typeof existingEvaluation?.isCorrect === "boolean"
            ? existingEvaluation.isCorrect
            : computeObjectiveCorrectness(question);
        const awardedMarks =
          existingEvaluation?.awardedMarks ??
          (isCorrect ? question.marks : 0);

        return {
          questionId: question.id,
          awardedMarks,
          feedback: existingEvaluation?.feedback?.trim() || null,
        };
      }

      return {
        questionId: question.id,
        awardedMarks: existingEvaluation?.awardedMarks ?? 0,
        feedback: existingEvaluation?.feedback?.trim() || null,
      };
    }),
  };
}
