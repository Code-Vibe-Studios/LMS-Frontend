import { StudentAssessmentDetailPage } from "@/features/assessments/student-assessment-detail-page";

export default async function StudentAssessmentDetailRoute({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return <StudentAssessmentDetailPage assessmentId={Number(id)} />;
}
