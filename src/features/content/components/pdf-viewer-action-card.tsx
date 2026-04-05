"use client";

import { Download, ExternalLink, RefreshCcw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { ContentType } from "@/features/content/types/content";
import { formatContentAccessExpiry } from "@/features/content/utils/content-format";
import { getContentTypeLabel } from "@/features/content/utils/content-file";

export function PdfViewerActionCard({
  title,
  type,
  fileName,
  accessUrl,
  expiresAt,
  onOpen,
  onDownload,
  onRefresh,
}: {
  title: string;
  type: Exclude<ContentType, "VIDEO">;
  fileName: string;
  accessUrl?: string | null;
  expiresAt?: string | null;
  onOpen: () => void;
  onDownload: () => void;
  onRefresh: () => void;
}) {
  const typeLabel = getContentTypeLabel(type);
  const actionLabel = type === "IMAGE" ? "image" : "file";

  return (
    <Card className="space-y-5">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-ocean-600">Secure {typeLabel.toLowerCase()} access</p>
        <h3 className="mt-2 text-2xl font-semibold text-ink-900">{title}</h3>
        <p className="mt-2 text-sm leading-6 text-ink-500">
          {type === "IMAGE"
            ? "Images open with short-lived backend-issued URLs and can be previewed before you open them in a new tab."
            : "Documents are opened using short-lived backend-issued URLs. Refresh access whenever the link expires."}
        </p>
      </div>

      {type === "IMAGE" && accessUrl ? (
        <div className="overflow-hidden rounded-[28px] border border-ink-100 bg-ink-50">
          <img alt={title} className="max-h-[420px] w-full object-contain" src={accessUrl} />
        </div>
      ) : null}

      <div className="rounded-[28px] border border-ink-100 bg-ocean-50 px-5 py-5 text-sm text-ocean-600">
        <p className="font-semibold">Current secure link</p>
        <p className="mt-2 text-ink-900">{fileName}</p>
        <p className="mt-2 break-all text-ink-500">{accessUrl ?? "Waiting for backend access URL."}</p>
        <p className="mt-3 text-xs uppercase tracking-[0.16em] text-ink-400">
          Expires {expiresAt ? formatContentAccessExpiry(expiresAt) : "when the backend marks it invalid"}
        </p>
      </div>

      <div className="flex flex-wrap gap-3">
        <Button disabled={!accessUrl} type="button" onClick={onOpen}>
          <ExternalLink className="size-4" />
          Open {actionLabel}
        </Button>
        <Button disabled={!accessUrl} type="button" variant="outline" onClick={onDownload}>
          <Download className="size-4" />
          Download {actionLabel}
        </Button>
        <Button type="button" variant="ghost" onClick={onRefresh}>
          <RefreshCcw className="size-4" />
          Refresh access URL
        </Button>
      </div>
    </Card>
  );
}
