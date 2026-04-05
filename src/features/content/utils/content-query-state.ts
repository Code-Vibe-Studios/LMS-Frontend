import type { QueryClient, QueryKey } from "@tanstack/react-query";

import { queryKeys } from "../../../lib/api/query-keys.ts";
import type { PaginatedResponse } from "../../../types/api";
import type {
  StudentContentFilters,
  StudentContentItem,
  TeacherContentFilters,
  TeacherContentItem,
} from "../types/content";

function normalizeSearch(value?: string) {
  return value?.trim().toLowerCase() ?? "";
}

function sortContentItems<T extends { orderIndex: number; createdAt?: string; title: string }>(items: T[]) {
  return [...items].sort((left, right) => {
    if (left.orderIndex !== right.orderIndex) {
      return left.orderIndex - right.orderIndex;
    }

    const leftTime = left.createdAt ? new Date(left.createdAt).getTime() : 0;
    const rightTime = right.createdAt ? new Date(right.createdAt).getTime() : 0;

    if (leftTime !== rightTime) {
      return rightTime - leftTime;
    }

    return left.title.localeCompare(right.title);
  });
}

function removeFromPage<T extends { id: number }>(page: PaginatedResponse<T>, contentId: number) {
  const existed = page.items.some((item) => item.id === contentId);

  if (!existed) {
    return page;
  }

  return {
    ...page,
    items: page.items.filter((item) => item.id !== contentId),
    meta: {
      ...page.meta,
      total: Math.max(page.meta.total - 1, 0),
    },
  };
}

function upsertIntoPage<T extends { id: number; orderIndex: number; createdAt?: string; title: string }>(
  page: PaginatedResponse<T>,
  content: T,
  shouldInclude: boolean,
) {
  const existingItems = page.items.filter((item) => item.id !== content.id);
  const existed = existingItems.length !== page.items.length;

  if (!shouldInclude) {
    return removeFromPage(page, content.id);
  }

  if (page.meta.page !== 1 && !existed) {
    return page;
  }

  const mergedItems = sortContentItems([content, ...existingItems]).slice(0, page.meta.pageSize);

  return {
    ...page,
    items: mergedItems,
    meta: {
      ...page.meta,
      total: existed ? page.meta.total : page.meta.total + 1,
    },
  };
}

function isTeacherContentFilters(value: unknown): value is TeacherContentFilters {
  return Boolean(value && typeof value === "object" && "page" in (value as object) && "pageSize" in (value as object));
}

function isStudentContentFilters(value: unknown): value is StudentContentFilters {
  return Boolean(value && typeof value === "object" && "batchId" in (value as object));
}

export function matchesTeacherContentFilters(content: TeacherContentItem, filters: Partial<TeacherContentFilters>) {
  const search = normalizeSearch(filters.search);

  return (
    (!filters.batchId || String(content.batch.id) === filters.batchId) &&
    (!filters.courseId || String(content.course.id) === filters.courseId) &&
    (!filters.status || filters.status === "ALL" || content.status === filters.status) &&
    (!filters.contentType || filters.contentType === "ALL" || content.type === filters.contentType) &&
    (!search ||
      `${content.title} ${content.description} ${content.course.title} ${content.batch.name}`.toLowerCase().includes(search))
  );
}

export function matchesStudentContentFilters(content: StudentContentItem, filters: Partial<StudentContentFilters>) {
  return (
    content.status === "PUBLISHED" &&
    (!filters.batchId || content.batch.id === filters.batchId) &&
    (!filters.contentType || filters.contentType === "ALL" || content.type === filters.contentType)
  );
}

export function syncTeacherContentListCaches(queryClient: QueryClient, content: TeacherContentItem) {
  const queries = queryClient.getQueryCache().findAll({ queryKey: queryKeys.teacherContentRoot });

  for (const query of queries) {
    const filters = isTeacherContentFilters(query.queryKey[1]) ? query.queryKey[1] : undefined;

    queryClient.setQueryData<PaginatedResponse<TeacherContentItem> | undefined>(query.queryKey, (previous) =>
      previous ? upsertIntoPage(previous, content, matchesTeacherContentFilters(content, filters ?? {})) : previous,
    );
  }
}

export function syncStudentContentListCaches(queryClient: QueryClient, content: StudentContentItem) {
  const queries = queryClient.getQueryCache().findAll({ queryKey: queryKeys.studentContentRoot });

  for (const query of queries) {
    const filters = isStudentContentFilters(query.queryKey[2]) ? query.queryKey[2] : undefined;
    const batchId = typeof query.queryKey[1] === "number" ? query.queryKey[1] : filters?.batchId;

    queryClient.setQueryData<PaginatedResponse<StudentContentItem> | undefined>(query.queryKey, (previous) =>
      previous
        ? upsertIntoPage(previous, content, matchesStudentContentFilters(content, { ...(filters ?? {}), batchId }))
        : previous,
    );
  }
}

function removeContentFromQuerySet(queryClient: QueryClient, queryKeysToUpdate: QueryKey[], contentId: number) {
  for (const queryKey of queryKeysToUpdate) {
    queryClient.setQueryData<PaginatedResponse<{ id: number }> | undefined>(queryKey, (previous) =>
      previous ? removeFromPage(previous, contentId) : previous,
    );
  }
}

export function removeTeacherContentFromListCaches(queryClient: QueryClient, contentId: number) {
  const queries = queryClient.getQueryCache().findAll({ queryKey: queryKeys.teacherContentRoot }).map((query) => query.queryKey);
  removeContentFromQuerySet(queryClient, queries, contentId);
}

export function removeStudentContentFromListCaches(queryClient: QueryClient, contentId: number) {
  const queries = queryClient.getQueryCache().findAll({ queryKey: queryKeys.studentContentRoot }).map((query) => query.queryKey);
  removeContentFromQuerySet(queryClient, queries, contentId);
}

export function removeContentFromAllListCaches(queryClient: QueryClient, contentId: number) {
  const queries = [
    ...queryClient.getQueryCache().findAll({ queryKey: queryKeys.teacherContentRoot }).map((query) => query.queryKey),
    ...queryClient.getQueryCache().findAll({ queryKey: queryKeys.studentContentRoot }).map((query) => query.queryKey),
  ];

  removeContentFromQuerySet(queryClient, queries, contentId);
}

export function invalidateTeacherContentQueries(queryClient: QueryClient) {
  queryClient.invalidateQueries({ queryKey: queryKeys.teacherContentRoot, refetchType: "active" });
  queryClient.invalidateQueries({ queryKey: queryKeys.teacherContentDetails, refetchType: "active" });
}

export function invalidateStudentContentQueries(queryClient: QueryClient) {
  queryClient.invalidateQueries({ queryKey: queryKeys.studentContentRoot, refetchType: "active" });
  queryClient.invalidateQueries({ queryKey: queryKeys.studentContentDetails, refetchType: "active" });
}

export function isTeacherContentQueryKey(queryKey: QueryKey) {
  return Array.isArray(queryKey) && queryKey[0] === queryKeys.teacherContentRoot[0];
}

export function isStudentContentQueryKey(queryKey: QueryKey) {
  return Array.isArray(queryKey) && queryKey[0] === queryKeys.studentContentRoot[0];
}
