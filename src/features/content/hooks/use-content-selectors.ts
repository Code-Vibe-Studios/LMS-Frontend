"use client";

import { useQuery } from "@tanstack/react-query";

import type { ContentBatchSummary, ContentCourseSummary, StudentCourseCard, TeacherAssignmentSnapshot } from "@/features/content/types/content";
import { queryKeys } from "@/lib/api/queryKeys";
import { dashboardService } from "@/lib/api/services";
import type { Batch } from "@/types/entities";

function mapBatchToContentBatch(batch: Batch): ContentBatchSummary {
  return {
    id: batch.id,
    name: batch.name,
    status: batch.status,
    startDate: batch.startDate,
    endDate: batch.endDate,
    course: {
      id: batch.course.id,
      title: batch.course.title,
      category: batch.course.category,
      status: batch.course.status,
    },
  };
}

function buildTeacherAssignments(batches: Batch[]): TeacherAssignmentSnapshot {
  const contentBatches = batches.map(mapBatchToContentBatch);
  const courses = Array.from(
    new Map<number, ContentCourseSummary>(contentBatches.map((batch) => [batch.course.id, batch.course])).values(),
  );

  return {
    batches: contentBatches,
    courses,
  };
}

function buildStudentCourses(batches: Batch[]): StudentCourseCard[] {
  const grouped = new Map<number, StudentCourseCard>();

  for (const batch of batches) {
    const mappedBatch = mapBatchToContentBatch(batch);
    const existing = grouped.get(mappedBatch.course.id);

    if (existing) {
      existing.batches.push(mappedBatch);
      continue;
    }

    grouped.set(mappedBatch.course.id, {
      course: mappedBatch.course,
      batches: [mappedBatch],
    });
  }

  return Array.from(grouped.values());
}

export function useTeacherAssignmentsQuery() {
  return useQuery({
    queryKey: queryKeys.teacherAssignments,
    queryFn: async () => {
      const summary = await dashboardService.getTeacherSummary();
      return buildTeacherAssignments(summary.assignedBatches);
    },
  });
}

export function useStudentAssignmentsQuery() {
  return useQuery({
    queryKey: queryKeys.studentAssignments,
    queryFn: async () => {
      const summary = await dashboardService.getStudentSummary();
      return {
        summary,
        courses: buildStudentCourses(summary.assignedBatches),
        batches: summary.assignedBatches.map(mapBatchToContentBatch),
      };
    },
  });
}
