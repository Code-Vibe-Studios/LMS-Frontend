import { TeacherAssessmentAnalyticsPage } from "@/features/assessments/teacher-assessment-analytics-page";

export default async function TeacherAssessmentAnalyticsRoute({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return <TeacherAssessmentAnalyticsPage assessmentId={Number(id)} />;
}
