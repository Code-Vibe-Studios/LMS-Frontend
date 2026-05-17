"use client";

import { Search } from "lucide-react";

import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import type {
  AssessmentStatus,
  AssessmentType,
  InstituteAssessmentFilters,
  StudentAssessmentFilters,
  TeacherAssessmentFilters,
} from "@/features/assessments/types/assessment";

type Option = {
  value: string;
  label: string;
  description?: string | null;
};

const statusOptions: Array<{ value: AssessmentStatus | "ALL"; label: string }> = [
  { value: "ALL", label: "All statuses" },
  { value: "DRAFT", label: "Draft" },
  { value: "PUBLISHED", label: "Published" },
  { value: "CLOSED", label: "Closed" },
  { value: "ARCHIVED", label: "Archived" },
];

const typeOptions: Array<{ value: AssessmentType | "ALL"; label: string }> = [
  { value: "ALL", label: "All types" },
  { value: "PRACTICE", label: "Practice" },
  { value: "QUIZ", label: "Quiz" },
  { value: "EXAM", label: "Exam" },
  { value: "GRADED", label: "Graded" },
];

export function AssessmentFilters({
  search,
  status,
  type,
  courseId,
  batchId,
  teacherId,
  dateFrom,
  dateTo,
  courseOptions,
  batchOptions,
  teacherOptions,
  searchPlaceholder = "Search by assessment title",
  onSearchChange,
  onStatusChange,
  onTypeChange,
  onCourseChange,
  onBatchChange,
  onTeacherChange,
  onDateFromChange,
  onDateToChange,
}: {
  search: string;
  status: TeacherAssessmentFilters["status"] | StudentAssessmentFilters["status"] | InstituteAssessmentFilters["status"];
  type?: TeacherAssessmentFilters["type"] | InstituteAssessmentFilters["type"];
  courseId?: string;
  batchId?: string;
  teacherId?: string;
  dateFrom?: string;
  dateTo?: string;
  courseOptions: Option[];
  batchOptions: Option[];
  teacherOptions?: Option[];
  searchPlaceholder?: string;
  onSearchChange: (value: string) => void;
  onStatusChange: (value: AssessmentStatus | "ALL") => void;
  onTypeChange?: (value: AssessmentType | "ALL") => void;
  onCourseChange: (value: string) => void;
  onBatchChange: (value: string) => void;
  onTeacherChange?: (value: string) => void;
  onDateFromChange?: (value: string) => void;
  onDateToChange?: (value: string) => void;
}) {
  return (
    <Card className="space-y-4">
      <div className="flex items-center gap-3 rounded-[24px] border border-ink-100 bg-white/75 px-4 py-3">
        <Search className="size-4 text-ink-400" />
        <Input
          className="h-auto border-0 bg-transparent px-0 focus:border-0 focus:ring-0"
          placeholder={searchPlaceholder}
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-7">
        <Select value={status ?? "ALL"} onChange={(event) => onStatusChange(event.target.value as AssessmentStatus | "ALL")}>
          {statusOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </Select>

        {onTypeChange ? (
          <Select value={type ?? "ALL"} onChange={(event) => onTypeChange(event.target.value as AssessmentType | "ALL")}>
            {typeOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        ) : null}

        <Select value={courseId ?? ""} onChange={(event) => onCourseChange(event.target.value)}>
          <option value="">All courses</option>
          {courseOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </Select>

        <Select value={batchId ?? ""} onChange={(event) => onBatchChange(event.target.value)}>
          <option value="">All batches</option>
          {batchOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </Select>

        {onTeacherChange ? (
          <Select value={teacherId ?? ""} onChange={(event) => onTeacherChange(event.target.value)}>
            <option value="">All teachers</option>
            {(teacherOptions ?? []).map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        ) : null}

        {onDateFromChange ? (
          <Input
            max={dateTo || undefined}
            type="date"
            value={dateFrom ?? ""}
            onChange={(event) => onDateFromChange(event.target.value)}
          />
        ) : null}

        {onDateToChange ? (
          <Input
            min={dateFrom || undefined}
            type="date"
            value={dateTo ?? ""}
            onChange={(event) => onDateToChange(event.target.value)}
          />
        ) : null}
      </div>
    </Card>
  );
}
