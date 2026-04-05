import { StatusPill } from "@/components/ui/status-pill";
import type { TeacherContentStatus } from "@/features/content/types/content";
import { getContentStatusLabel, getContentStatusTone } from "@/features/content/utils/content-format";

export function ContentStatusBadge({ status }: { status: TeacherContentStatus }) {
  return <StatusPill label={getContentStatusLabel(status)} tone={getContentStatusTone(status)} />;
}
