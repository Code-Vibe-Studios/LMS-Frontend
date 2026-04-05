import test from "node:test";
import assert from "node:assert/strict";

import { inferContentTypeFromAsset, isSupportedUploadFile } from "./content-file.ts";

test("inferContentTypeFromAsset classifies images from mime type", () => {
  assert.equal(
    inferContentTypeFromAsset({
      backendType: "PDF",
      mimeType: "image/png",
      fileName: "diagram.png",
    }),
    "IMAGE",
  );
});

test("inferContentTypeFromAsset classifies office documents from file extension", () => {
  assert.equal(
    inferContentTypeFromAsset({
      mimeType: "",
      fileName: "lesson-plan.docx",
    }),
    "DOCUMENT",
  );
});

test("isSupportedUploadFile rejects unsupported files", () => {
  assert.equal(
    isSupportedUploadFile({
      name: "archive.exe",
      type: "application/x-msdownload",
    }),
    false,
  );
});
