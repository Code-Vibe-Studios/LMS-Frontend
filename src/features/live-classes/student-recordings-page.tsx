"use client";

import { RecordingsList } from "@/features/live-classes/components/recordings-list";
import { useRecordings } from "@/features/live-classes/hooks/use-live-classes";
import { InlineError } from "@/components/ui/inline-error";
import { PageHeader } from "@/components/ui/page-header";
import { APP_ROUTES } from "@/lib/constants/routes";

export function StudentRecordingsPage() {
  const recordingsQuery = useRecordings({}, { refetchInterval: 15_000 });

  return (
    <div className="space-y-6">
      <PageHeader
        description="Watch private session recordings for your assigned batches. Recording will appear under Recordings once available."
        eyebrow="Student workspace"
        title="Recordings"
      />

      {recordingsQuery.isError ? <InlineError message="Unable to load recordings right now." /> : null}

      <RecordingsList
        buildHref={(recording) => APP_ROUTES.studentRecordingDetail(recording.recordingId)}
        isLoading={recordingsQuery.isLoading}
        items={recordingsQuery.data?.items ?? []}
      />
    </div>
  );
}
