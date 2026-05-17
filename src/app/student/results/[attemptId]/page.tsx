import { StudentResultByAttemptPage } from "@/features/assessments/student-result-by-attempt-page";

export default async function StudentResultByAttemptRoute({
  params,
}: {
  params: Promise<{ attemptId: string }>;
}) {
  const { attemptId } = await params;

  return <StudentResultByAttemptPage attemptId={Number(attemptId)} />;
}
