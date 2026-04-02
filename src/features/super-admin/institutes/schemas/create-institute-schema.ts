import { z } from "zod";

import { PHONE_REGEX } from "@/lib/utils/validation";

export const createInstituteSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Institute name must be at least 2 characters.")
    .max(150, "Institute name must be at most 150 characters."),
  code: z
    .string()
    .trim()
    .min(2, "Institute code must be at least 2 characters.")
    .max(50, "Institute code must be at most 50 characters.")
    .regex(/^[A-Za-z0-9 _-]+$/, "Institute code can only contain letters, numbers, spaces, hyphens, and underscores."),
  email: z
    .string()
    .trim()
    .min(1, "Institute email is required.")
    .max(150, "Institute email must be at most 150 characters.")
    .email("Enter a valid institute email."),
  phone: z.string().trim().regex(PHONE_REGEX, "Enter a valid phone number."),
  address: z
    .string()
    .trim()
    .min(3, "Address must be at least 3 characters.")
    .max(500, "Address must be at most 500 characters."),
  status: z.enum(["ACTIVE", "INACTIVE"]),
});

export type CreateInstituteSchemaValues = z.infer<typeof createInstituteSchema>;
