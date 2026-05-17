import { TeacherAttemptEvaluatePage } from "@/features/assessments/teacher-attempt-evaluate-page";

export default async function TeacherAttemptEvaluateRoute({
  params,
}: {
  params: Promise<{ attemptId: string }>;
}) {
  const { attemptId } = await params;

  return <TeacherAttemptEvaluatePage attemptId={Number(attemptId)} />;
}
