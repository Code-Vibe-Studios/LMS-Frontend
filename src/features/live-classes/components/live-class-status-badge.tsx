import { StatusPill } from "@/components/ui/status-pill";
import type { LiveClassStatus } from "@/features/live-classes/types/live-class";
import { getLiveClassStatusLabel, getLiveClassStatusTone } from "@/features/live-classes/utils/live-class-format";

export function LiveClassStatusBadge({ status }: { status: LiveClassStatus }) {
  return <StatusPill label={getLiveClassStatusLabel(status)} tone={getLiveClassStatusTone(status)} />;
}
