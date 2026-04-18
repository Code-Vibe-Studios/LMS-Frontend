import { TeacherAssessmentEditPage } from "@/features/assessments/teacher-assessment-edit-page";

export default async function TeacherAssessmentEditRoute({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return <TeacherAssessmentEditPage assessmentId={Number(id)} />;
}
