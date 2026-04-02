import { z } from "zod";

import { PHONE_REGEX, STRONG_PASSWORD_REGEX } from "@/lib/utils/validation";

export const createInstituteAdminSchema = z
  .object({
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
    email: z
      .string()
      .trim()
      .min(1, "Email is required.")
      .max(150, "Email must be at most 150 characters.")
      .email("Enter a valid email address."),
    phone: z.string().trim().regex(PHONE_REGEX, "Enter a valid phone number."),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters.")
      .max(64, "Password must be at most 64 characters.")
      .regex(
        STRONG_PASSWORD_REGEX,
        "Password must include uppercase, lowercase, number, and special character.",
      ),
    confirmPassword: z.string().min(1, "Please confirm the password."),
    instituteId: z
      .string()
      .trim()
      .min(1, "Select an institute.")
      .transform((value) => Number(value))
      .refine((value) => Number.isInteger(value) && value > 0, "Select an institute."),
    status: z.enum(["ACTIVE", "INACTIVE"]),
  })
  .refine((values) => values.password === values.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match.",
  });

export type CreateInstituteAdminSchemaInput = z.input<typeof createInstituteAdminSchema>;
export type CreateInstituteAdminSchemaValues = z.output<typeof createInstituteAdminSchema>;
