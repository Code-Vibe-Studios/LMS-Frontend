import { StudentAssessmentSubmittedPage } from "@/features/assessments/student-assessment-submitted-page";

export default async function StudentAssessmentSubmittedRoute({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return <StudentAssessmentSubmittedPage assessmentId={Number(id)} />;
}
