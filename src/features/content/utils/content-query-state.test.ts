import test from "node:test";
import assert from "node:assert/strict";

import { QueryClient } from "@tanstack/react-query";

import { queryKeys } from "../../../lib/api/query-keys.ts";
import type { PaginatedResponse } from "../../../types/api.ts";
import type { StudentContentItem, TeacherContentItem } from "../types/content.ts";
import {
  invalidateTeacherContentQueries,
  matchesTeacherContentFilters,
  removeStudentContentFromListCaches,
  syncStudentContentListCaches,
  syncTeacherContentListCaches,
} from "./content-query-state.ts";

function createTeacherContent(overrides: Partial<TeacherContentItem> = {}): TeacherContentItem {
  return {
    id: 101,
    title: "Module 1 Notes",
    description: "Uploaded notes",
    type: "DOCUMENT",
    mimeType: "application/pdf",
    fileName: "module-1.pdf",
    fileSizeBytes: 2048,
    durationSeconds: null,
    orderIndex: 1,
    status: "DRAFT",
    uploadState: "UPLOADED",
    createdAt: "2026-04-04T10:00:00Z",
    updatedAt: "2026-04-04T10:05:00Z",
    course: {
      id: 4,
      title: "Spring Boot Masterclass",
      category: "Backend",
      status: "PUBLISHED",
    },
    batch: {
      id: 10,
      name: "Spring Boot April",
      course: {
        id: 4,
        title: "Spring Boot Masterclass",
        category: "Backend",
        status: "PUBLISHED",
      },
    },
    ...overrides,
  };
}

function createStudentContent(overrides: Partial<StudentContentItem> = {}): StudentContentItem {
  return {
    ...createTeacherContent({
      id: 202,
      status: "PUBLISHED",
      title: "Published Session Recording",
      type: "VIDEO",
      mimeType: "video/mp4",
      fileName: "session.mp4",
    }),
    progressPercent: 0,
    completed: false,
    ...overrides,
  };
}

function createPage<T>(items: T[]): PaginatedResponse<T> {
  return {
    items,
    meta: {
      page: 1,
      pageSize: 10,
      total: items.length,
      totalPages: 1,
    },
  };
}

test("matchesTeacherContentFilters keeps drafts visible to teachers", () => {
  const content = createTeacherContent({ status: "DRAFT" });

  assert.equal(
    matchesTeacherContentFilters(content, {
      page: 1,
      pageSize: 10,
      status: "DRAFT",
    }),
    true,
  );
});

test("syncTeacherContentListCaches inserts a newly uploaded draft into matching teacher caches", () => {
  const queryClient = new QueryClient();
  const draft = createTeacherContent({ status: "DRAFT", id: 301 });

  queryClient.setQueryData(
    queryKeys.teacherContentList({
      page: 1,
      pageSize: 10,
      status: "ALL",
    }),
    createPage<TeacherContentItem>([]),
  );

  syncTeacherContentListCaches(queryClient, draft);

  const page = queryClient.getQueryData<PaginatedResponse<TeacherContentItem>>(
    queryKeys.teacherContentList({
      page: 1,
      pageSize: 10,
      status: "ALL",
    }),
  );

  assert.equal(page?.items[0]?.id, 301);
  assert.equal(page?.items[0]?.status, "DRAFT");
});

test("syncTeacherContentListCaches inserts a newly uploaded published item into matching teacher caches", () => {
  const queryClient = new QueryClient();
  const published = createTeacherContent({ status: "PUBLISHED", id: 302 });

  queryClient.setQueryData(
    queryKeys.teacherContentList({
      page: 1,
      pageSize: 10,
      status: "PUBLISHED",
    }),
    createPage<TeacherContentItem>([]),
  );

  syncTeacherContentListCaches(queryClient, published);

  const page = queryClient.getQueryData<PaginatedResponse<TeacherContentItem>>(
    queryKeys.teacherContentList({
      page: 1,
      pageSize: 10,
      status: "PUBLISHED",
    }),
  );

  assert.equal(page?.items[0]?.id, 302);
  assert.equal(page?.items[0]?.status, "PUBLISHED");
});

test("syncStudentContentListCaches adds published content for the matching batch", () => {
  const queryClient = new QueryClient();
  const published = createStudentContent({ id: 401, batch: { ...createStudentContent().batch, id: 55 } });

  queryClient.setQueryData(
    queryKeys.studentContentList(55, {
      batchId: 55,
      page: 1,
      pageSize: 20,
      contentType: "ALL",
    }),
    createPage<StudentContentItem>([]),
  );

  syncStudentContentListCaches(queryClient, published);

  const page = queryClient.getQueryData<PaginatedResponse<StudentContentItem>>(
    queryKeys.studentContentList(55, {
      batchId: 55,
      page: 1,
      pageSize: 20,
      contentType: "ALL",
    }),
  );

  assert.equal(page?.items[0]?.id, 401);
});

test("syncStudentContentListCaches does not add draft content to student caches", () => {
  const queryClient = new QueryClient();
  const draft = createStudentContent({ id: 402, status: "DRAFT", batch: { ...createStudentContent().batch, id: 56 } });

  queryClient.setQueryData(
    queryKeys.studentContentList(56, {
      batchId: 56,
      page: 1,
      pageSize: 20,
      contentType: "ALL",
    }),
    createPage<StudentContentItem>([]),
  );

  syncStudentContentListCaches(queryClient, draft);

  const page = queryClient.getQueryData<PaginatedResponse<StudentContentItem>>(
    queryKeys.studentContentList(56, {
      batchId: 56,
      page: 1,
      pageSize: 20,
      contentType: "ALL",
    }),
  );

  assert.equal(page?.items.length, 0);
});

test("invalidateTeacherContentQueries marks teacher content queries stale after upload completion", async () => {
  const queryClient = new QueryClient();
  const key = queryKeys.teacherContentList({
    page: 1,
    pageSize: 10,
    status: "ALL",
  });

  queryClient.setQueryData(key, createPage<TeacherContentItem>([createTeacherContent()]));
  await invalidateTeacherContentQueries(queryClient);

  assert.equal(queryClient.getQueryState(key)?.isInvalidated, true);
});

test("removeStudentContentFromListCaches removes hidden items from student views", () => {
  const queryClient = new QueryClient();
  const published = createStudentContent({ id: 403, batch: { ...createStudentContent().batch, id: 57 } });
  const key = queryKeys.studentContentList(57, {
    batchId: 57,
    page: 1,
    pageSize: 20,
    contentType: "ALL",
  });

  queryClient.setQueryData(key, createPage<StudentContentItem>([published]));
  removeStudentContentFromListCaches(queryClient, 403);

  const page = queryClient.getQueryData<PaginatedResponse<StudentContentItem>>(key);
  assert.equal(page?.items.length, 0);
});
