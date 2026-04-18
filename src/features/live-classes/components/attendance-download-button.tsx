"use client";

import { Download } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useDownloadAttendance } from "@/features/live-classes/hooks/use-live-classes";

export function AttendanceDownloadButton({
  sessionId,
  disabled = false,
}: {
  sessionId: string;
  disabled?: boolean;
}) {
  const downloadMutation = useDownloadAttendance();

  return (
    <Button
      disabled={disabled}
      isLoading={downloadMutation.isPending}
      size="sm"
      type="button"
      variant="outline"
      onClick={() => downloadMutation.mutate({ sessionId })}
    >
      <Download className="size-4" />
      Download Attendance
    </Button>
  );
}
