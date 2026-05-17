"use client";

import Link from "next/link";
import { CalendarPlus, Eye, Square, XCircle } from "lucide-react";

import { AttendanceDownloadButton } from "@/features/live-classes/components/attendance-download-button";
import { LiveClassesList } from "@/features/live-classes/components/live-classes-list";
import { useCancelLiveClass, useEndLiveClass, useLiveClasses } from "@/features/live-classes/hooks/use-live-classes";
import { Button } from "@/components/ui/button";
import { InlineError } from "@/components/ui/inline-error";
import { PageHeader } from "@/components/ui/page-header";
import { getApiErrorMessage } from "@/lib/api/axios";
import { APP_ROUTES } from "@/lib/constants/routes";

export function InstituteAdminLiveClassesPage() {
  const liveClassesQuery = useLiveClasses("institute-admin");
  const cancelMutation = useCancelLiveClass();
  const endMutation = useEndLiveClass();

  return (
    <div className="space-y-6">
      <PageHeader
        action={
          <Link href={APP_ROUTES.adminLiveClassesCreate}>
            <Button type="button">
              <CalendarPlus className="size-4" />
              Schedule live class
            </Button>
          </Link>
        }
        description="Schedule institute-wide live classes, track their lifecycle, and export attendance after delivery."
        eyebrow="Institute operations"
        title="Live classes"
      />

      {liveClassesQuery.isError ? (
        <InlineError message={getApiErrorMessage(liveClassesQuery.error, "Unable to load live classes right now.")} />
      ) : null}

      <LiveClassesList
        emptyDescription="Scheduled and completed live classes will appear here once your institute begins hosting them."
        emptyTitle="No live classes scheduled yet"
        isLoading={liveClassesQuery.isLoading}
        items={liveClassesQuery.data?.items ?? []}
        renderActions={(session) => (
          <>
            <Link href={APP_ROUTES.adminLiveClassDetail(session.sessionId)}>
              <Button size="sm" type="button" variant="ghost">
                <Eye className="size-4" />
                View
              </Button>
            </Link>
            <AttendanceDownloadButton sessionId={session.sessionId} />
            {session.status === "SCHEDULED" ? (
              <Button
                isLoading={cancelMutation.isPending && cancelMutation.variables === session.sessionId}
                size="sm"
                type="button"
                variant="outline"
                onClick={() => cancelMutation.mutate(session.sessionId)}
              >
                <XCircle className="size-4" />
                Cancel
              </Button>
            ) : null}
            {session.status === "LIVE" ? (
              <Button
                isLoading={endMutation.isPending && endMutation.variables?.sessionId === session.sessionId}
                size="sm"
                type="button"
                variant="danger"
                onClick={() => endMutation.mutate({ scope: "institute-admin", sessionId: session.sessionId })}
              >
                <Square className="size-4" />
                End session
              </Button>
            ) : null}
          </>
        )}
      />
    </div>
  );
}
