import { Eye, FileText, ImageIcon, Video } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { TeacherContentItem } from "@/features/content/types/content";
import { formatFileSize } from "@/features/content/utils/content-format";

export function ContentPreviewCard({
  content,
  debugMode = false,
}: {
  content: TeacherContentItem;
  debugMode?: boolean;
}) {
  const previewUrl = content.previewUrl ?? content.storage?.signedUrl ?? content.storage?.publicUrl ?? null;

  return (
    <Card className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-ocean-600">Preview</p>
          <h2 className="mt-2 font-display text-3xl text-ink-900">{content.title}</h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-ink-500">{content.description}</p>
        </div>
        {previewUrl ? (
          <a href={previewUrl} rel="noreferrer" target="_blank">
            <Button type="button" variant="outline">
              <Eye className="size-4" />
              Open preview
            </Button>
          </a>
        ) : null}
      </div>

      <div className="overflow-hidden rounded-[28px] border border-ink-100 bg-ink-900/95">
        {content.type === "VIDEO" && previewUrl ? (
          <video className="aspect-video w-full" controls preload="metadata" src={previewUrl} />
        ) : content.type === "IMAGE" && previewUrl ? (
          <img alt={content.title} className="aspect-[16/10] w-full object-cover" src={previewUrl} />
        ) : content.type === "DOCUMENT" && previewUrl ? (
          <div className="flex aspect-[16/10] items-center justify-center p-8 text-center text-white">
            <div>
              <FileText className="mx-auto size-12 text-white/80" />
              <p className="mt-4 text-lg font-semibold">Secure document preview available</p>
              <p className="mt-2 text-sm text-white/70">Open the preview in a new tab to inspect the uploaded file.</p>
            </div>
          </div>
        ) : (
          <div className="flex aspect-[16/10] items-center justify-center p-8 text-center text-white">
            <div>
              {content.type === "VIDEO" ? (
                <Video className="mx-auto size-12 text-white/80" />
              ) : content.type === "IMAGE" ? (
                <ImageIcon className="mx-auto size-12 text-white/80" />
              ) : (
                <FileText className="mx-auto size-12 text-white/80" />
              )}
              <p className="mt-4 text-lg font-semibold">Preview becomes available when the backend exposes a secure URL</p>
              <p className="mt-2 text-sm text-white/70">
                The frontend will never derive storage access on its own. It only uses backend-approved links when present.
              </p>
            </div>
          </div>
        )}
      </div>

      <div className="grid gap-4 rounded-[28px] border border-ink-100 bg-white/65 p-5 text-sm text-ink-500 sm:grid-cols-2 xl:grid-cols-4">
        <MetadataItem label="Course" value={content.course.title} />
        <MetadataItem label="Batch" value={content.batch.name} />
        <MetadataItem label="File name" value={content.fileName} />
        <MetadataItem label="File size" value={formatFileSize(content.fileSizeBytes)} />
      </div>

      {debugMode && content.storage ? (
        <div className="rounded-[28px] border border-ink-100 bg-ink-50/80 p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-ink-400">Debug storage fields</p>
          <div className="mt-4 grid gap-4 text-sm text-ink-500 sm:grid-cols-2">
            <MetadataItem label="Object key" value={content.storage.objectKey ?? "—"} />
            <MetadataItem label="Bucket" value={content.storage.bucketName ?? "—"} />
            <MetadataItem label="ETag" value={content.storage.etag ?? "—"} />
            <MetadataItem label="Provider" value={content.storage.provider ?? "—"} />
            <MetadataItem label="Signed URL" value={content.storage.signedUrl ?? "—"} />
            <MetadataItem label="Public URL" value={content.storage.publicUrl ?? "—"} />
          </div>
        </div>
      ) : null}
    </Card>
  );
}

function MetadataItem({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-ink-400">{label}</p>
      <p className="mt-2 font-medium text-ink-900">{value || "—"}</p>
    </div>
  );
}
