import { StatusPill } from "@/components/ui/status-pill";
import type { RecordingStatus } from "@/features/live-classes/types/live-class";
import { getRecordingStatusLabel, getRecordingStatusTone } from "@/features/live-classes/utils/live-class-format";

export function RecordingStatusBadge({ status }: { status: RecordingStatus }) {
  return <StatusPill label={getRecordingStatusLabel(status)} tone={getRecordingStatusTone(status)} />;
}
