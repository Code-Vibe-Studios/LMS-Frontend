import { z } from "zod";

import type { ContentType } from "../types/content.ts";
import {
  getContentTypeMaxSizeBytes,
  getContentTypeMaxSizeLabel,
  getUnsupportedUploadFileMessage,
  inferContentTypeFromAsset,
  isSupportedUploadFile,
  MAX_DOCUMENT_SIZE_BYTES,
  MAX_IMAGE_SIZE_BYTES,
  MAX_VIDEO_SIZE_BYTES,
} from "../utils/content-file.ts";

function isFileLike(value: unknown): value is File {
  return typeof File !== "undefined" && value instanceof File;
}

export const uploadContentSchema = z
  .object({
    courseId: z.string().min(1, "Select a course."),
    batchId: z.string().min(1, "Select a batch."),
    title: z.string().min(3, "Title must be at least 3 characters."),
    description: z.string().min(10, "Description must be at least 10 characters."),
    file: z.custom<File>(isFileLike, "Select a file to upload."),
    orderIndex: z.coerce.number().int("Order index must be a whole number.").min(0, "Order index cannot be negative."),
    status: z.enum(["DRAFT", "PUBLISHED"]),
  })
  .superRefine((value, ctx) => {
    if (!isFileLike(value.file)) {
      return;
    }

    if (!isSupportedUploadFile(value.file)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["file"],
        message: getUnsupportedUploadFileMessage(),
      });

      return;
    }

    const contentType = inferContentTypeFromAsset({
      mimeType: value.file.type,
      fileName: value.file.name,
    });
    const maxSizeBytes = getContentTypeMaxSizeBytes(contentType);

    if (value.file.size > maxSizeBytes) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["file"],
        message: `${contentType === "VIDEO" ? "Video" : contentType === "IMAGE" ? "Image" : "Document"} files must be ${getContentTypeMaxSizeLabel(contentType)} or smaller.`,
      });
    }
  })
  .transform((value) => ({
    ...value,
    contentType: inferContentTypeFromAsset({
      mimeType: value.file.type,
      fileName: value.file.name,
    }) as ContentType,
  }));

export const editContentSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters."),
  description: z.string().min(10, "Description must be at least 10 characters."),
  orderIndex: z.coerce.number().int("Order index must be a whole number.").min(0, "Order index cannot be negative."),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]),
});

export const fileValidationRules = {
  video: {
    acceptedMimeTypes: ["video/*"],
    maxSizeBytes: MAX_VIDEO_SIZE_BYTES,
  },
  image: {
    acceptedMimeTypes: ["image/*"],
    maxSizeBytes: MAX_IMAGE_SIZE_BYTES,
  },
  document: {
    acceptedMimeTypes: [".pdf", ".doc", ".docx", ".ppt", ".pptx", ".xls", ".xlsx", ".txt", ".zip"],
    maxSizeBytes: MAX_DOCUMENT_SIZE_BYTES,
  },
} as const;
