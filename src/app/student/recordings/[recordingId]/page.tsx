import { StudentRecordingDetailPage } from "@/features/live-classes/student-recording-detail-page";

export default async function StudentRecordingDetailRoute({
  params,
}: {
  params: Promise<{ recordingId: string }>;
}) {
  const { recordingId } = await params;

  return <StudentRecordingDetailPage recordingId={recordingId} />;
}
