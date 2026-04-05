import test from "node:test";
import assert from "node:assert/strict";

import { uploadContentSchema } from "./content-schemas.ts";

function createBasePayload(file: File) {
  return {
    courseId: "1",
    batchId: "2",
    title: "Week 1 asset",
    description: "Detailed notes for the week one session.",
    file,
    orderIndex: 0,
    status: "DRAFT" as const,
  };
}

test("uploadContentSchema accepts supported image uploads", () => {
  const file = new File(["image"], "whiteboard.png", { type: "image/png" });
  const parsed = uploadContentSchema.parse(createBasePayload(file));

  assert.equal(parsed.contentType, "IMAGE");
});

test("uploadContentSchema accepts supported video uploads", () => {
  const file = new File(["video"], "lecture.mov", { type: "video/quicktime" });
  const parsed = uploadContentSchema.parse(createBasePayload(file));

  assert.equal(parsed.contentType, "VIDEO");
});

test("uploadContentSchema accepts supported document uploads", () => {
  const file = new File(["document"], "outline.docx", {
    type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  });
  const parsed = uploadContentSchema.parse(createBasePayload(file));

  assert.equal(parsed.contentType, "DOCUMENT");
});

test("uploadContentSchema rejects unsupported uploads", () => {
  const file = new File(["binary"], "script.exe", { type: "application/x-msdownload" });
  const result = uploadContentSchema.safeParse(createBasePayload(file));

  assert.equal(result.success, false);

  if (!result.success) {
    assert.match(result.error.issues[0]?.message ?? "", /Unsupported file type/i);
  }
});
