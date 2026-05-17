"use client";

import { useMemo, useRef, useState } from "react";
import { FileImage, FileSpreadsheet, FileText, Film, UploadCloud, X } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { UploadQueueItemState } from "@/features/content/types/content";
import { formatFileSize } from "@/features/content/utils/content-format";
import {
  CONTENT_UPLOAD_ACCEPT,
  getContentTypeMaxSizeBytes,
  getContentTypeMaxSizeLabel,
  getUnsupportedUploadFileMessage,
  inferContentTypeFromAsset,
  isSupportedUploadFile,
} from "@/features/content/utils/content-file";

export function R2UploadQueue({
  items,
  isUploading,
  disabled = false,
  onAddFiles,
  onRemoveItem,
  onRetryItem,
  onCancelUpload,
}: {
  items: UploadQueueItemState[];
  isUploading?: boolean;
  disabled?: boolean;
  onAddFiles: (files: File[]) => void;
  onRemoveItem: (itemId: string) => void;
  onRetryItem?: (itemId: string) => void;
  onCancelUpload?: () => void;
}) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const totalSize = useMemo(() => items.reduce((sum, item) => sum + item.fileSizeBytes, 0), [items]);

  const handleFiles = (list: FileList | null) => {
    if (!list?.length) {
      return;
    }

    const selectedFiles = Array.from(list);
    const validFiles: File[] = [];

    for (const file of selectedFiles) {
      if (!isSupportedUploadFile(file)) {
        toast.error(getUnsupportedUploadFileMessage());
        continue;
      }

      const type = inferContentTypeFromAsset({
        mimeType: file.type,
        fileName: file.name,
      });
      const maxSizeBytes = getContentTypeMaxSizeBytes(type);

      if (file.size > maxSizeBytes) {
        toast.error(`${file.name} exceeds ${getContentTypeMaxSizeLabel(type)} for ${type.toLowerCase()} uploads.`);
        continue;
      }

      validFiles.push(file);
    }

    if (validFiles.length) {
      onAddFiles(validFiles);
    }
  };

  return (
    <div className="space-y-4">
      <div
        className={`rounded-[28px] border-2 border-dashed p-5 transition ${
          isDragOver
            ? "border-ocean-500 bg-ocean-50"
            : "border-ink-200 bg-white/70"
        }`}
        onDragOver={(event) => {
          event.preventDefault();
          if (!disabled) {
            setIsDragOver(true);
          }
        }}
        onDragLeave={(event) => {
          event.preventDefault();
          setIsDragOver(false);
        }}
        onDrop={(event) => {
          event.preventDefault();
          setIsDragOver(false);
          if (disabled) {
            return;
          }

          handleFiles(event.dataTransfer.files);
        }}
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-ocean-600">Upload queue</p>
            <p className="mt-2 text-sm text-ink-500">
              Drag and drop files here, or browse from your device.
            </p>
            <p className="mt-1 text-xs text-ink-400">
              Supported: video, images, PDF, DOC/DOCX, XLS/XLSX, PPT/PPTX, TXT, ZIP.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button
              disabled={disabled}
              type="button"
              variant="outline"
              onClick={() => fileInputRef.current?.click()}
            >
              <UploadCloud className="size-4" />
              Add files
            </Button>
            {isUploading && onCancelUpload ? (
              <Button type="button" variant="danger" onClick={onCancelUpload}>
                Cancel upload
              </Button>
            ) : null}
          </div>
        </div>

        <Input
          ref={fileInputRef}
          accept={CONTENT_UPLOAD_ACCEPT}
          className="hidden"
          multiple
          type="file"
          onChange={(event) => {
            handleFiles(event.target.files);
            event.currentTarget.value = "";
          }}
        />
      </div>

      {items.length ? (
        <div className="space-y-3 rounded-[28px] border border-ink-100 bg-white/70 p-4">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-ink-800">{items.length} file(s) queued</p>
            <p className="text-xs text-ink-500">{formatFileSize(totalSize)} total</p>
          </div>

          <div className="space-y-2">
            {items.map((item) => (
              <div className="rounded-2xl border border-ink-100 bg-white px-4 py-3" key={item.id}>
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 text-ocean-600">{renderTypeIcon(item.mimeType, item.fileName)}</div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-ink-900">{item.fileName}</p>
                        <p className="text-xs text-ink-500">{formatFileSize(item.fileSizeBytes)}</p>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        {item.status === "error" && onRetryItem ? (
                          <Button size="sm" type="button" variant="outline" onClick={() => onRetryItem(item.id)}>
                            Retry
                          </Button>
                        ) : null}
                        {item.status !== "uploading" ? (
                          <button
                            className="rounded-full border border-ink-200 p-1 text-ink-500 hover:text-danger-500"
                            type="button"
                            onClick={() => onRemoveItem(item.id)}
                          >
                            <X className="size-4" />
                          </button>
                        ) : null}
                      </div>
                    </div>

                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-ink-100">
                      <div
                        className={`h-full rounded-full ${
                          item.status === "error"
                            ? "bg-danger-500"
                            : item.status === "success"
                              ? "bg-success-500"
                              : item.status === "cancelled"
                                ? "bg-sand-200"
                                : "bg-ocean-500"
                        }`}
                        style={{ width: `${Math.max(0, Math.min(item.progress, 100))}%` }}
                      />
                    </div>
                    <div className="mt-1 flex items-center justify-between text-xs text-ink-500">
                      <span>{formatQueueStatus(item.status)}</span>
                      <span>{Math.round(item.progress)}%</span>
                    </div>
                    {item.errorMessage ? (
                      <p className="mt-2 text-xs text-danger-500">{item.errorMessage}</p>
                    ) : null}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}

function formatQueueStatus(status: UploadQueueItemState["status"]) {
  switch (status) {
    case "uploading":
      return "Uploading";
    case "success":
      return "Uploaded";
    case "error":
      return "Failed";
    case "cancelled":
      return "Cancelled";
    default:
      return "Queued";
  }
}

function renderTypeIcon(mimeType: string, fileName: string) {
  const contentType = inferContentTypeFromAsset({ mimeType, fileName });

  if (contentType === "VIDEO") {
    return <Film className="size-4" />;
  }

  if (contentType === "IMAGE") {
    return <FileImage className="size-4" />;
  }

  const lowerCaseName = fileName.toLowerCase();

  if (lowerCaseName.endsWith(".xls") || lowerCaseName.endsWith(".xlsx")) {
    return <FileSpreadsheet className="size-4" />;
  }

  return <FileText className="size-4" />;
}
