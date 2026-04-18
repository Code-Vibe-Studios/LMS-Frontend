import { TeacherAssessmentDetailPage } from "@/features/assessments/teacher-assessment-detail-page";

export default async function TeacherAssessmentDetailRoute({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return <TeacherAssessmentDetailPage assessmentId={Number(id)} />;
}
