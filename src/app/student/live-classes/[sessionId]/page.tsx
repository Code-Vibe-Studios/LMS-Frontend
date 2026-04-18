import { StudentLiveClassSessionPage } from "@/features/live-classes/student-live-class-session-page";

export default async function StudentLiveClassDetailRoute({
  params,
}: {
  params: Promise<{ sessionId: string }>;
}) {
  const { sessionId } = await params;

  return <StudentLiveClassSessionPage sessionId={sessionId} />;
}
