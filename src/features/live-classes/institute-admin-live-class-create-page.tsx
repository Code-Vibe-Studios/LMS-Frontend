"use client";

import { startTransition } from "react";
import { useRouter } from "next/navigation";

import { LiveClassCreateForm } from "@/features/live-classes/components/live-class-create-form";
import { useCreateLiveClass } from "@/features/live-classes/hooks/use-live-classes";
import { useBatches } from "@/hooks/use-batches";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { InlineError } from "@/components/ui/inline-error";
import { PageHeader } from "@/components/ui/page-header";
import { APP_ROUTES } from "@/lib/constants/routes";

export function InstituteAdminLiveClassCreatePage() {
  const router = useRouter();
  const batchesQuery = useBatches();
  const createMutation = useCreateLiveClass();

  return (
    <div className="space-y-6">
      <PageHeader
        description="Choose a batch, select one of its assigned teachers, and schedule a Jitsi-backed live class."
        eyebrow="Institute admin"
        title="Schedule live class"
      />

      {batchesQuery.isError ? <InlineError message="Unable to load institute batches right now." /> : null}

      {!batchesQuery.isLoading && !(batchesQuery.data?.length ?? 0) ? (
        <Card>
          <EmptyState
            title="No batches available"
            description="Create and configure a batch before you schedule a live class for it."
          />
        </Card>
      ) : batchesQuery.data ? (
        <LiveClassCreateForm
          batches={batchesQuery.data}
          isSubmitting={createMutation.isPending}
          onSubmit={async (values) => {
            const selectedBatch = batchesQuery.data.find((batch) => String(batch.id) === values.batchId);

            if (!selectedBatch) {
              return;
            }

            const created = await createMutation.mutateAsync({
              courseId: selectedBatch.course.id,
              title: values.title,
              description: values.description.trim() || null,
              batchId: Number(values.batchId),
              hostTeacherId: Number(values.teacherId),
              scheduledStartAt: new Date(values.scheduledStartAt).toISOString(),
              scheduledEndAt: new Date(values.scheduledEndAt).toISOString(),
              autoRecordEnabled: values.autoRecordEnabled,
              attendanceRequired: values.attendanceRequired,
            });

            startTransition(() => {
              router.push(APP_ROUTES.adminLiveClassDetail(created.sessionId));
            });
          }}
        />
      ) : (
        <div className="h-[520px] animate-pulse rounded-[32px] bg-ink-50" />
      )}
    </div>
  );
}
