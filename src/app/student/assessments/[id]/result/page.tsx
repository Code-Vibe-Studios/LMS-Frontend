import { StudentAssessmentResultPage } from "@/features/assessments/student-assessment-result-page";

export default async function StudentAssessmentResultRoute({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return <StudentAssessmentResultPage assessmentId={Number(id)} />;
}
