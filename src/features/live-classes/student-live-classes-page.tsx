"use client";

import Link from "next/link";
import { Eye } from "lucide-react";

import { LiveClassesList } from "@/features/live-classes/components/live-classes-list";
import { useLiveClasses } from "@/features/live-classes/hooks/use-live-classes";
import { InlineError } from "@/components/ui/inline-error";
import { PageHeader } from "@/components/ui/page-header";
import { getApiErrorMessage } from "@/lib/api/axios";
import { APP_ROUTES } from "@/lib/constants/routes";

export function StudentLiveClassesPage() {
  const liveClassesQuery = useLiveClasses("student");

  return (
    <div className="space-y-6">
      <PageHeader
        description="Join live classes for your assigned batches once the teacher starts the session."
        eyebrow="Student workspace"
        title="Live classes"
      />

      {liveClassesQuery.isError ? (
        <InlineError message={getApiErrorMessage(liveClassesQuery.error, "Unable to load live classes right now.")} />
      ) : null}

      <LiveClassesList
        emptyDescription="Once your teachers schedule and start live sessions for your batches, they will appear here."
        emptyTitle="No live classes available"
        isLoading={liveClassesQuery.isLoading}
        items={liveClassesQuery.data?.items ?? []}
        renderActions={(session) => (
          <Link href={APP_ROUTES.studentLiveClassDetail(session.sessionId)}>
            <button className="inline-flex h-10 items-center gap-2 rounded-full bg-ocean-100 px-4 text-sm font-semibold text-ocean-600 transition hover:bg-ocean-200" type="button">
              <Eye className="size-4" />
              View session
            </button>
          </Link>
        )}
      />
    </div>
  );
}
