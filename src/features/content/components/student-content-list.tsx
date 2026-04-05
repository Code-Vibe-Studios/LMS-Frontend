"use client";

import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { ContentTypeIcon } from "@/features/content/components/content-type-icon";
import type { StudentContentFilter, StudentContentItem } from "@/features/content/types/content";
import { getContentTypeLabel } from "@/features/content/utils/content-file";
import { formatDuration, formatFileSize } from "@/features/content/utils/content-format";

const filterOptions: StudentContentFilter[] = ["ALL", "VIDEO", "IMAGE", "DOCUMENT"];

export function StudentContentList({
  items,
  activeFilter,
  isLoading,
  buildHref,
  onFilterChange,
}: {
  items: StudentContentItem[];
  activeFilter: StudentContentFilter;
  isLoading?: boolean;
  buildHref: (item: StudentContentItem) => string;
  onFilterChange: (filter: StudentContentFilter) => void;
}) {
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-3">
        {filterOptions.map((filter) => (
          <Button
            key={filter}
            size="sm"
            type="button"
            variant={filter === activeFilter ? "primary" : "outline"}
            onClick={() => onFilterChange(filter)}
          >
            {filter === "ALL" ? "All content" : `${getContentTypeLabel(filter)}s`}
          </Button>
        ))}
      </div>

      {isLoading ? (
        <div className="grid gap-4 lg:grid-cols-2">
          {Array.from({ length: 4 }).map((_, index) => (
            <div className="h-60 animate-pulse rounded-[28px] bg-ink-50" key={index} />
          ))}
        </div>
      ) : items.length ? (
        <div className="grid gap-4 lg:grid-cols-2">
          {items.map((item) => (
            <Link href={buildHref(item)} key={item.id}>
              <Card className="h-full transition hover:-translate-y-0.5 hover:border-ocean-200 hover:shadow-[0_20px_45px_rgba(31,87,115,0.12)]">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <ContentTypeIcon type={item.type} />
                  <span className="rounded-full bg-success-50 px-3 py-1 text-xs font-semibold text-success-500">
                    {item.completed ? "Completed" : `${Math.round(item.progressPercent ?? 0)}% complete`}
                  </span>
                </div>
                <h3 className="mt-4 text-xl font-semibold text-ink-900">{item.title}</h3>
                <p className="mt-2 text-sm font-medium text-ink-500">{item.fileName}</p>
                <p className="mt-3 line-clamp-3 text-sm leading-6 text-ink-500">{item.description}</p>

                <div className="mt-5 grid gap-3 text-sm text-ink-500 sm:grid-cols-2">
                  <Meta label="Batch" value={item.batch.name} />
                  <Meta label="Order" value={String(item.orderIndex)} />
                  <Meta label="Duration" value={formatDuration(item.durationSeconds)} />
                  <Meta label="Size" value={formatFileSize(item.fileSizeBytes)} />
                </div>

                <div className="mt-5 h-2 overflow-hidden rounded-full bg-ink-100">
                  <div
                    className="h-full rounded-full bg-success-500 transition-all"
                    style={{ width: `${Math.max(0, Math.min(item.progressPercent ?? 0, 100))}%` }}
                  />
                </div>
              </Card>
            </Link>
          ))}
        </div>
      ) : (
        <Card>
          <EmptyState
            title="No published content yet"
            description="Published learning material for this batch will appear here as soon as your teacher releases it."
          />
        </Card>
      )}
    </div>
  );
}

function Meta({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ink-400">{label}</p>
      <p className="mt-2 font-medium text-ink-900">{value || "—"}</p>
    </div>
  );
}
