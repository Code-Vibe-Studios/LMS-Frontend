"use client";

import { Eye, FilePenLine, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { PaginationControls } from "@/components/ui/pagination-controls";
import { ContentStatusBadge } from "@/features/content/components/content-status-badge";
import { ContentTypeIcon } from "@/features/content/components/content-type-icon";
import type { TeacherContentItem } from "@/features/content/types/content";
import { formatContentCreatedDate, formatFileSize } from "@/features/content/utils/content-format";

interface ContentTableProps {
  rows: TeacherContentItem[];
  isLoading?: boolean;
  page: number;
  totalPages: number;
  totalItems: number;
  emptyTitle?: string;
  emptyDescription?: string;
  actionState?: {
    publishingId?: number | null;
    unpublishingId?: number | null;
    archivingId?: number | null;
    deletingId?: number | null;
  };
  onPageChange: (page: number) => void;
  onView: (content: TeacherContentItem) => void;
  onEdit: (content: TeacherContentItem) => void;
  onPublish: (content: TeacherContentItem) => void;
  onUnpublish: (content: TeacherContentItem) => void;
  onArchive: (content: TeacherContentItem) => void;
  onDelete: (content: TeacherContentItem) => void;
}

export function ContentTable({
  rows,
  isLoading,
  page,
  totalPages,
  totalItems,
  emptyTitle = "No content uploaded yet",
  emptyDescription = "Upload your first draft or published item to start building this batch library.",
  actionState,
  onPageChange,
  onView,
  onEdit,
  onPublish,
  onUnpublish,
  onArchive,
  onDelete,
}: ContentTableProps) {
  if (isLoading) {
    return (
      <Card className="space-y-4">
        {Array.from({ length: 5 }).map((_, index) => (
          <div className="h-20 animate-pulse rounded-[24px] bg-ink-50" key={index} />
        ))}
      </Card>
    );
  }

  if (!rows.length) {
    return (
      <Card>
        <EmptyState
          title={emptyTitle}
          description={emptyDescription}
        />
      </Card>
    );
  }

  return (
    <Card className="space-y-5">
      <div className="hidden overflow-x-auto lg:block">
        <table className="min-w-full divide-y divide-ink-100">
          <thead>
            <tr className="text-left text-xs font-semibold uppercase tracking-[0.18em] text-ink-400">
              <th className="pb-4">Title</th>
              <th className="px-3 pb-4">Type</th>
              <th className="px-3 pb-4">Course</th>
              <th className="px-3 pb-4">Batch</th>
              <th className="px-3 pb-4">File size</th>
              <th className="px-3 pb-4">Status</th>
              <th className="px-3 pb-4">Order</th>
              <th className="px-3 pb-4">Created</th>
              <th className="px-3 pb-4">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ink-100 text-sm text-ink-600">
            {rows.map((content) => (
              <tr className="align-top" key={content.id}>
                <td className="py-5">
                  <div className="min-w-[220px]">
                    <p className="font-semibold text-ink-900">{content.title}</p>
                    <p className="mt-1 text-xs font-medium text-ink-500">{content.fileName}</p>
                    <p className="mt-1 line-clamp-2 text-xs leading-5 text-ink-400">{content.description}</p>
                  </div>
                </td>
                <td className="px-3 py-5">
                  <ContentTypeIcon type={content.type} />
                </td>
                <td className="px-3 py-5">
                  <div>
                    <p className="font-medium text-ink-900">{content.course.title}</p>
                    <p className="mt-1 text-xs text-ink-400">{content.course.category}</p>
                  </div>
                </td>
                <td className="px-3 py-5">{content.batch.name}</td>
                <td className="px-3 py-5">{formatFileSize(content.fileSizeBytes)}</td>
                <td className="px-3 py-5">
                  <ContentStatusBadge status={content.status} />
                </td>
                <td className="px-3 py-5">{content.orderIndex}</td>
                <td className="px-3 py-5">{formatContentCreatedDate(content.createdAt)}</td>
                <td className="px-3 py-5">
                  <ActionButtons
                    actionState={actionState}
                    content={content}
                    onArchive={onArchive}
                    onDelete={onDelete}
                    onEdit={onEdit}
                    onPublish={onPublish}
                    onUnpublish={onUnpublish}
                    onView={onView}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="grid gap-4 lg:hidden">
        {rows.map((content) => (
          <div className="rounded-[24px] border border-ink-100 bg-white/70 p-5" key={content.id}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-lg font-semibold text-ink-900">{content.title}</p>
                <p className="mt-1 text-sm font-medium text-ink-500">{content.fileName}</p>
                <p className="mt-2 text-sm leading-6 text-ink-500">{content.description}</p>
              </div>
              <ContentStatusBadge status={content.status} />
            </div>

            <div className="mt-4 grid gap-3 text-sm text-ink-500 sm:grid-cols-2">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ink-400">Type</p>
                <div className="mt-2">
                  <ContentTypeIcon type={content.type} />
                </div>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ink-400">Course</p>
                <p className="mt-2 font-medium text-ink-900">{content.course.title}</p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ink-400">Batch</p>
                <p className="mt-2 font-medium text-ink-900">{content.batch.name}</p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ink-400">File size</p>
                <p className="mt-2 font-medium text-ink-900">{formatFileSize(content.fileSizeBytes)}</p>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              <ActionButtons
                actionState={actionState}
                content={content}
                onArchive={onArchive}
                onDelete={onDelete}
                onEdit={onEdit}
                onPublish={onPublish}
                onUnpublish={onUnpublish}
                onView={onView}
              />
            </div>
          </div>
        ))}
      </div>

      <PaginationControls page={page} totalItems={totalItems} totalPages={totalPages} onPageChange={onPageChange} />
    </Card>
  );
}

function ActionButtons({
  content,
  actionState,
  onView,
  onEdit,
  onPublish,
  onUnpublish,
  onArchive,
  onDelete,
}: {
  content: TeacherContentItem;
  actionState?: ContentTableProps["actionState"];
  onView: (content: TeacherContentItem) => void;
  onEdit: (content: TeacherContentItem) => void;
  onPublish: (content: TeacherContentItem) => void;
  onUnpublish: (content: TeacherContentItem) => void;
  onArchive: (content: TeacherContentItem) => void;
  onDelete: (content: TeacherContentItem) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      <Button size="sm" variant="ghost" type="button" onClick={() => onView(content)}>
        <Eye className="size-4" />
        View
      </Button>
      <Button size="sm" variant="ghost" type="button" onClick={() => onEdit(content)}>
        <FilePenLine className="size-4" />
        Edit
      </Button>
      {content.status === "PUBLISHED" ? (
        <Button
          isLoading={actionState?.unpublishingId === content.id}
          size="sm"
          variant="outline"
          type="button"
          onClick={() => onUnpublish(content)}
        >
          Unpublish
        </Button>
      ) : (
        <Button
          isLoading={actionState?.publishingId === content.id}
          size="sm"
          variant="secondary"
          type="button"
          onClick={() => onPublish(content)}
        >
          Publish
        </Button>
      )}
      <Button
        isLoading={actionState?.archivingId === content.id}
        size="sm"
        variant="outline"
        type="button"
        onClick={() => onArchive(content)}
      >
        Archive
      </Button>
      <Button
        isLoading={actionState?.deletingId === content.id}
        size="sm"
        variant="danger"
        type="button"
        onClick={() => onDelete(content)}
      >
        <Trash2 className="size-4" />
        Delete
      </Button>
    </div>
  );
}
