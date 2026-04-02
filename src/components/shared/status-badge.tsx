import { Badge } from "@/components/ui/badge";
import type { EntityStatus } from "@/types/common";

export function StatusBadge({ status }: { status: EntityStatus }) {
  return <Badge variant={status === "ACTIVE" ? "success" : "warning"}>{status}</Badge>;
}
