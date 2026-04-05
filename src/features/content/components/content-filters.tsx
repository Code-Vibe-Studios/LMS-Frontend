"use client";

import type { SelectionOption } from "@/types/entities";
import type { ContentType, TeacherContentStatus } from "@/features/content/types/content";
import { Card } from "@/components/ui/card";
import { SearchField } from "@/components/ui/search-field";
import { Select } from "@/components/ui/select";

interface ContentFiltersProps {
  search: string;
  status: TeacherContentStatus | "ALL";
  courseId: string;
  batchId: string;
  contentType: ContentType | "ALL";
  courseOptions: SelectionOption[];
  batchOptions: SelectionOption[];
  onSearchChange: (value: string) => void;
  onStatusChange: (value: TeacherContentStatus | "ALL") => void;
  onCourseChange: (value: string) => void;
  onBatchChange: (value: string) => void;
  onContentTypeChange: (value: ContentType | "ALL") => void;
}

export function ContentFilters({
  search,
  status,
  courseId,
  batchId,
  contentType,
  courseOptions,
  batchOptions,
  onSearchChange,
  onStatusChange,
  onCourseChange,
  onBatchChange,
  onContentTypeChange,
}: ContentFiltersProps) {
  return (
    <Card className="space-y-4">
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.3fr)_repeat(4,minmax(0,1fr))]">
        <SearchField
          value={search}
          placeholder="Search by content title"
          onChange={onSearchChange}
        />
        <Select value={courseId} onChange={(event) => onCourseChange(event.target.value)}>
          <option value="">All courses</option>
          {courseOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </Select>
        <Select value={batchId} onChange={(event) => onBatchChange(event.target.value)}>
          <option value="">All batches</option>
          {batchOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </Select>
        <Select value={status} onChange={(event) => onStatusChange(event.target.value as TeacherContentStatus | "ALL")}>
          <option value="ALL">All statuses</option>
          <option value="DRAFT">Draft</option>
          <option value="PUBLISHED">Published</option>
          <option value="ARCHIVED">Archived</option>
        </Select>
        <Select value={contentType} onChange={(event) => onContentTypeChange(event.target.value as ContentType | "ALL")}>
          <option value="ALL">All types</option>
          <option value="VIDEO">Video</option>
          <option value="IMAGE">Image</option>
          <option value="DOCUMENT">Document</option>
        </Select>
      </div>
    </Card>
  );
}
