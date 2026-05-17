"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { toast } from "sonner";

import { ContentStatusBadge } from "@/features/content/components/content-status-badge";
import { ContentTypeIcon } from "@/features/content/components/content-type-icon";
import { PdfViewerActionCard } from "@/features/content/components/pdf-viewer-action-card";
import { VideoPlayer } from "@/features/content/components/video-player";
import {
  useStudentContentAccessUrlQuery,
  useStudentContentDetailQuery,
  useUpdateStudentProgressMutation,
} from "@/features/content/hooks/use-student-content";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { InlineError } from "@/components/ui/inline-error";
import { PageHeader } from "@/components/ui/page-header";
import { APP_ROUTES } from "@/lib/constants/routes";
import { formatDuration, formatFileSize } from "@/features/content/utils/content-format";
import { downloadFile, openFileInNewTab, R2DownloadError } from "@/lib/r2-download";

export function StudentContentDetailPage({ contentId }: { contentId: number }) {
  const contentQuery = useStudentContentDetailQuery(contentId);
  const content = contentQuery.data;
  const accessUrlQuery = useStudentContentAccessUrlQuery(contentId, Boolean(content));
  const progressMutation = useUpdateStudentProgressMutation(contentId);
  const lastReportedProgressRef = useRef(0);
  const [isOpeningAsset, setIsOpeningAsset] = useState(false);
  const [isDownloadingAsset, setIsDownloadingAsset] = useState(false);

  useEffect(() => {
    lastReportedProgressRef.current = content?.progressPercent ?? 0;
  }, [content?.progressPercent]);

  useEffect(() => {
    const expiresAt = accessUrlQuery.data?.expiresAt;

    if (!expiresAt) {
      return;
    }

    const refreshAt = new Date(expiresAt).getTime() - Date.now() - 30_000;

    if (refreshAt <= 0) {
      void accessUrlQuery.refetch();
      return;
    }

    const timeoutId = window.setTimeout(() => {
      void accessUrlQuery.refetch();
    }, refreshAt);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [accessUrlQuery, accessUrlQuery.data?.expiresAt]);

  const reportProgress = (payload: { progressPercent: number; positionSeconds: number; completed: boolean }) => {
    const nextProgress = Math.max(payload.progressPercent, lastReportedProgressRef.current);

    if (nextProgress <= lastReportedProgressRef.current && !payload.completed) {
      return;
    }

    lastReportedProgressRef.current = nextProgress;
    progressMutation.mutate({
      progressPercent: nextProgress,
      positionSeconds: payload.positionSeconds,
      completed: payload.completed,
    });
  };

  const refreshSignedAccessUrl = async () => {
    const refreshed = await accessUrlQuery.refetch();
    const refreshedUrl = refreshed.data?.url;

    if (!refreshedUrl) {
      throw new Error("Unable to refresh secure access URL.");
    }

    return {
      url: refreshedUrl,
      expiresAt: refreshed.data?.expiresAt ?? null,
    };
  };

  const handleOpenAsset = async () => {
    if (!content) {
      return;
    }

    const accessUrl = accessUrlQuery.data?.url;

    if (!accessUrl || isOpeningAsset) {
      return;
    }

    setIsOpeningAsset(true);

    try {
      await openFileInNewTab({ signedUrl: accessUrl });
      reportProgress({ progressPercent: 100, positionSeconds: 0, completed: true });
    } catch (error) {
      if (error instanceof R2DownloadError && (error.code === "HTTP" || error.code === "CORS" || error.code === "NETWORK")) {
        try {
          const refreshed = await refreshSignedAccessUrl();
          await openFileInNewTab({ signedUrl: refreshed.url });
          reportProgress({ progressPercent: 100, positionSeconds: 0, completed: true });
          toast.success("Secure file access refreshed.");
        } catch (retryError) {
          toast.error(retryError instanceof Error ? retryError.message : "Unable to open file.");
        }
      } else {
        toast.error(error instanceof Error ? error.message : "Unable to open file.");
      }
    } finally {
      setIsOpeningAsset(false);
    }
  };

  const handleDownloadAsset = async () => {
    if (!content) {
      return;
    }

    const accessUrl = accessUrlQuery.data?.url;

    if (!accessUrl || isDownloadingAsset) {
      return;
    }

    setIsDownloadingAsset(true);

    try {
      await downloadFile({
        signedUrl: accessUrl,
        fileName: content.fileName,
        fallbackToDirectUrl: true,
      });
      reportProgress({ progressPercent: 100, positionSeconds: 0, completed: true });
      toast.success("Download started.");
    } catch (error) {
      if (error instanceof R2DownloadError && (error.code === "HTTP" || error.code === "CORS" || error.code === "NETWORK")) {
        try {
          const refreshed = await refreshSignedAccessUrl();
          await downloadFile({
            signedUrl: refreshed.url,
            fileName: content.fileName,
            fallbackToDirectUrl: true,
          });
          reportProgress({ progressPercent: 100, positionSeconds: 0, completed: true });
          toast.success("Download started.");
        } catch (retryError) {
          toast.error(retryError instanceof Error ? retryError.message : "Unable to download file.");
        }
      } else {
        toast.error(error instanceof Error ? error.message : "Unable to download file.");
      }
    } finally {
      setIsDownloadingAsset(false);
    }
  };

  if (contentQuery.isLoading && !content) {
    return (
      <div className="space-y-6">
        <div className="h-32 animate-pulse rounded-[32px] bg-ink-50" />
        <div className="h-[520px] animate-pulse rounded-[32px] bg-ink-50" />
      </div>
    );
  }

  if (contentQuery.isError || !content) {
    return (
      <Card className="space-y-4">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-ocean-600">Student content</p>
        <h1 className="font-display text-4xl text-ink-900">Content unavailable</h1>
        <InlineError message="We couldn't load this learning item right now." />
        <Link href={APP_ROUTES.studentCourses}>
          <Button type="button" variant="outline">
            <ArrowLeft className="size-4" />
            Back to courses
          </Button>
        </Link>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        action={
          <Link href={APP_ROUTES.studentBatchContent(content.batch.id)}>
            <Button type="button" variant="outline">
              <ArrowLeft className="size-4" />
              Back to batch content
            </Button>
          </Link>
        }
        description="Protected learning assets open through secure, time-limited access."
        eyebrow="Student workspace"
        title={content.title}
      />

      {contentQuery.isError ? <InlineError message="Unable to load content details right now." /> : null}
      {accessUrlQuery.isError ? <InlineError message="Unable to prepare secure content access right now." /> : null}

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.4fr)_420px]">
        <div className="space-y-6">
          {content.type === "VIDEO" && accessUrlQuery.data?.url ? (
            <VideoPlayer
              initialProgress={content.progressPercent}
              expiresAt={accessUrlQuery.data?.expiresAt}
              src={accessUrlQuery.data.url}
              title={content.title}
              onProgress={reportProgress}
              onRefreshAccessUrl={refreshSignedAccessUrl}
            />
          ) : content.type === "IMAGE" || content.type === "DOCUMENT" ? (
            <PdfViewerActionCard
              accessUrl={accessUrlQuery.data?.url}
              expiresAt={accessUrlQuery.data?.expiresAt}
              fileName={content.fileName}
              title={content.title}
              type={content.type}
              onDownload={handleDownloadAsset}
              onOpen={handleOpenAsset}
              onRefresh={() => {
                void refreshSignedAccessUrl().then(
                  () => {
                    toast.success("Secure access refreshed.");
                  },
                  (error: unknown) => {
                    toast.error(error instanceof Error ? error.message : "Unable to refresh secure access.");
                  },
                );
              }}
            />
          ) : (
            <Card className="space-y-4">
              <p className="text-sm text-ink-500">Preparing secure access to this content.</p>
            </Card>
          )}

          <Card className="space-y-4">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-ocean-600">About this content</p>
            <p className="text-sm leading-7 text-ink-500">{content.description}</p>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <ContentTypeIcon type={content.type} />
              <ContentStatusBadge status={content.status} />
            </div>
            <div className="grid gap-4 text-sm text-ink-500 sm:grid-cols-2">
              <Meta label="Course">{content.course.title}</Meta>
              <Meta label="Batch">{content.batch.name}</Meta>
              <Meta label="Order">{String(content.orderIndex)}</Meta>
              <Meta label="Duration">{formatDuration(content.durationSeconds)}</Meta>
              <Meta label="File name">{content.fileName}</Meta>
              <Meta label="File size">{formatFileSize(content.fileSizeBytes)}</Meta>
              <Meta label="Progress">{`${Math.round(content.progressPercent ?? 0)}%`}</Meta>
            </div>
          </Card>

          <Card className="space-y-4">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-ocean-600">Completion</p>
            <div className="h-3 overflow-hidden rounded-full bg-ink-100">
              <div
                className="h-full rounded-full bg-success-500 transition-all"
                style={{ width: `${Math.max(0, Math.min(content.progressPercent ?? 0, 100))}%` }}
              />
            </div>
            <p className="text-sm leading-6 text-ink-500">
              {content.completed
                ? "Completed"
                : "Completion updates as you watch videos or open protected images and documents."}
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
}

function Meta({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ink-400">{label}</p>
      <div className="mt-2 font-medium text-ink-900">{children}</div>
    </div>
  );
}
