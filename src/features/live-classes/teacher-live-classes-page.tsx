"use client";

import Link from "next/link";
import { Eye } from "lucide-react";

import { LiveClassesList } from "@/features/live-classes/components/live-classes-list";
import { useLiveClasses } from "@/features/live-classes/hooks/use-live-classes";
import { InlineError } from "@/components/ui/inline-error";
import { PageHeader } from "@/components/ui/page-header";
import { getApiErrorMessage } from "@/lib/api/axios";
import { APP_ROUTES } from "@/lib/constants/routes";

export function TeacherLiveClassesPage() {
  const liveClassesQuery = useLiveClasses("teacher");

  return (
    <div className="space-y-6">
      <PageHeader
        description="Start, rejoin, and end the live classes assigned to your teaching batches."
        eyebrow="Teacher workspace"
        title="Live classes"
      />

      {liveClassesQuery.isError ? (
        <InlineError message={getApiErrorMessage(liveClassesQuery.error, "Unable to load your live classes right now.")} />
      ) : null}

      <LiveClassesList
        emptyDescription="Your scheduled and active live classes will appear here when the institute assigns them to your batches."
        emptyTitle="No live classes assigned yet"
        isLoading={liveClassesQuery.isLoading}
        items={liveClassesQuery.data?.items ?? []}
        renderActions={(session) => (
          <Link href={APP_ROUTES.teacherLiveClassDetail(session.sessionId)}>
            <button className="inline-flex h-10 items-center gap-2 rounded-full bg-ocean-100 px-4 text-sm font-semibold text-ocean-600 transition hover:bg-ocean-200" type="button">
              <Eye className="size-4" />
              Open session
            </button>
          </Link>
        )}
      />
    </div>
  );
}
