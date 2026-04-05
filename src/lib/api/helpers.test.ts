import test from "node:test";
import assert from "node:assert/strict";

import { normalizeArrayPayload, normalizePaginatedResponse } from "./helpers.ts";

test("normalizeArrayPayload unwraps standardized backend list envelopes", () => {
  const response = {
    success: true,
    message: "Content fetched successfully",
    data: {
      content: [{ id: 11, title: "Week 1" }],
      page: 0,
      size: 20,
      totalElements: 1,
      totalPages: 1,
      last: true,
    },
  };

  const items = normalizeArrayPayload<{ id: number; title: string }>(response);

  assert.deepEqual(items, [{ id: 11, title: "Week 1" }]);
});

test("normalizePaginatedResponse reads pagination from nested data containers", () => {
  const response = {
    success: true,
    message: "Content fetched successfully",
    data: {
      content: [{ id: 21 }, { id: 22 }],
      page: 0,
      size: 20,
      totalElements: 2,
      totalPages: 1,
      last: true,
    },
  };

  const normalized = normalizePaginatedResponse<{ id: number }>(response);

  assert.equal(normalized.meta.page, 1);
  assert.equal(normalized.meta.pageSize, 20);
  assert.equal(normalized.meta.total, 2);
  assert.equal(normalized.meta.totalPages, 1);
  assert.deepEqual(normalized.items.map((item) => item.id), [21, 22]);
});
