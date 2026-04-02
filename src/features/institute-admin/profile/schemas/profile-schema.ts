import { z } from "zod";

import { PHONE_REGEX } from "@/lib/utils/validation";

export const instituteAdminProfileSchema = z.object({
  firstName: z
    .string()
    .trim()
    .min(2, "First name must be at least 2 characters.")
    .max(100, "First name must be at most 100 characters."),
  lastName: z
    .string()
    .trim()
    .min(2, "Last name must be at least 2 characters.")
    .max(100, "Last name must be at most 100 characters."),
  phone: z.string().trim().regex(PHONE_REGEX, "Enter a valid phone number."),
});

export type InstituteAdminProfileSchemaValues = z.infer<typeof instituteAdminProfileSchema>;
