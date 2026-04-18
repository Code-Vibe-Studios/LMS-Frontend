import { TeacherLiveClassSessionPage } from "@/features/live-classes/teacher-live-class-session-page";

export default async function TeacherLiveClassDetailRoute({
  params,
}: {
  params: Promise<{ sessionId: string }>;
}) {
  const { sessionId } = await params;

  return <TeacherLiveClassSessionPage sessionId={sessionId} />;
}
