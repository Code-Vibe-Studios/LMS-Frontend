import { z } from "zod";

const PHONE_REGEX = /^[0-9+\-() ]{7,20}$/;
const STRONG_PASSWORD_REGEX =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d]).{8,64}$/;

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

export type CreateInstituteValues = z.infer<typeof createInstituteSchema>;
export type CreateInstituteAdminInput = z.input<typeof createInstituteAdminSchema>;
export type CreateInstituteAdminValues = z.output<typeof createInstituteAdminSchema>;
