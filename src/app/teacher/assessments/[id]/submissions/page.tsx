import { TeacherAssessmentSubmissionsPage } from "@/features/assessments/teacher-assessment-submissions-page";

export default async function TeacherAssessmentSubmissionsRoute({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return <TeacherAssessmentSubmissionsPage assessmentId={Number(id)} />;
}
