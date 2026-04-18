import { StudentAssessmentAttemptPage } from "@/features/assessments/student-assessment-attempt-page";

export default async function StudentAssessmentAttemptRoute({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return <StudentAssessmentAttemptPage assessmentId={Number(id)} />;
}
