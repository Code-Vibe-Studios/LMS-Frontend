"use client";

import { startTransition } from "react";
import { useRouter } from "next/navigation";

import { UploadContentForm } from "@/features/content/components/upload-content-form";
import { UploadProgressCard } from "@/features/content/components/upload-progress-card";
import { useTeacherAssignmentsQuery } from "@/features/content/hooks/use-content-selectors";
import { useTeacherContentUploadMutation } from "@/features/content/hooks/use-teacher-content";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { InlineError } from "@/components/ui/inline-error";
import { PageHeader } from "@/components/ui/page-header";
import { APP_ROUTES } from "@/lib/constants/routes";

export function TeacherUploadPage() {
  const router = useRouter();
  const assignmentsQuery = useTeacherAssignmentsQuery();
  const uploadMutation = useTeacherContentUploadMutation();

  return (
    <div className="space-y-6">
      <PageHeader
        description="Upload videos, images, and documents directly from the browser to secure storage, then finalize them through the teacher content API."
        eyebrow="Teacher workspace"
        title="Upload protected content"
      />

      {assignmentsQuery.isError ? <InlineError message="Unable to load your assigned courses and batches right now." /> : null}

      {!assignmentsQuery.isLoading && !(assignmentsQuery.data?.batches.length ?? 0) ? (
        <Card>
          <EmptyState
            title="You are not assigned to any batches"
            description="Teachers can upload content only for batches currently mapped to their account."
          />
        </Card>
      ) : (
        <section className="grid gap-6 xl:grid-cols-[minmax(0,1.5fr)_420px]">
          <div className="space-y-6">
            {assignmentsQuery.data ? (
              <UploadContentForm
                assignments={assignmentsQuery.data}
                isSubmitting={uploadMutation.isPending}
                onSubmit={async (values) => {
                  try {
                    await uploadMutation.mutateAsync(values);
                    startTransition(() => {
                      router.push(APP_ROUTES.teacherContent);
                    });
                  } catch {
                    return;
                  }
                }}
              />
            ) : (
              <div className="h-[520px] animate-pulse rounded-[32px] bg-ink-50" />
            )}
          </div>

          <div className="space-y-6">
            <UploadProgressCard
              uploadState={uploadMutation.uploadState}
              onReset={() => {
                uploadMutation.reset();
                uploadMutation.resetUploadState();
              }}
              onRetry={() => {
                uploadMutation.reset();
                uploadMutation.resetUploadState();
              }}
            />

            <Card className="space-y-4">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-ocean-600">Security notes</p>
              <div className="space-y-3 text-sm leading-6 text-ink-500">
                <p>The browser uploads files directly to Cloudflare R2 using the presigned PUT URL returned by the backend.</p>
                <p>Required upload headers from the backend are forwarded exactly, including any signed Content-Type value.</p>
                <p>The frontend never stores bucket credentials, signing logic, or long-lived content access URLs.</p>
              </div>
            </Card>

            <Card className="space-y-4">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-ocean-600">Assigned scope</p>
              <div className="grid gap-4 sm:grid-cols-2">
                <ScopeMetric label="Courses" value={String(assignmentsQuery.data?.courses.length ?? 0)} />
                <ScopeMetric label="Batches" value={String(assignmentsQuery.data?.batches.length ?? 0)} />
              </div>
            </Card>
          </div>
        </section>
      )}
    </div>
  );
}

function ScopeMetric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[24px] border border-ink-100 bg-white/70 px-5 py-5">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ink-400">{label}</p>
      <p className="mt-3 text-3xl font-semibold text-ink-900">{value}</p>
    </div>
  );
}
