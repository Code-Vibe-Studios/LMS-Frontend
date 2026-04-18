import { TeacherAssessmentReviewPage } from "@/features/assessments/teacher-assessment-review-page";

export default async function TeacherAssessmentReviewRoute({
  params,
}: {
  params: Promise<{ id: string; attemptId: string }>;
}) {
  const { id, attemptId } = await params;

  return <TeacherAssessmentReviewPage assessmentId={Number(id)} attemptId={Number(attemptId)} />;
}
