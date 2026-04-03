import { z } from "zod";

export const teacherFormSchema = z.object({
  firstName: z.string().min(2, "First name must be at least 2 characters."),
  lastName: z.string().min(1, "Last name is required."),
  email: z.string().email("Enter a valid teacher email."),
  phone: z
    .string()
    .trim()
    .regex(/^[+]?[0-9\-\s]{7,20}$/, "Enter a valid phone number."),
  password: z
    .string()
    .min(8, "Temporary password must be at least 8 characters.")
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d]).{8,64}$/, "Password must include upper, lower, number, and symbol."),
  status: z.enum(["ACTIVE", "INACTIVE"]),
});

export const studentFormSchema = z.object({
  firstName: z.string().min(2, "First name must be at least 2 characters."),
  lastName: z.string().min(1, "Last name is required."),
  email: z.string().email("Enter a valid student email."),
  phone: z
    .string()
    .trim()
    .regex(/^[+]?[0-9\-\s]{7,20}$/, "Enter a valid phone number."),
  password: z
    .string()
    .min(8, "Temporary password must be at least 8 characters.")
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d]).{8,64}$/, "Password must include upper, lower, number, and symbol."),
  status: z.enum(["ACTIVE", "INACTIVE"]),
});

export const courseFormSchema = z.object({
  title: z.string().min(3, "Course title must be at least 3 characters."),
  description: z.string().min(10, "Description must be at least 10 characters."),
  category: z.string().min(2, "Category is required."),
  thumbnailUrl: z.union([z.url("Enter a valid thumbnail URL."), z.literal(""), z.undefined()]),
  status: z.enum(["DRAFT", "PUBLISHED"]),
});

export const batchFormSchema = z
  .object({
    name: z.string().min(3, "Batch name must be at least 3 characters."),
    courseId: z.string().min(1, "Select a course."),
    startDate: z.string().min(1, "Start date is required."),
    endDate: z.string().min(1, "End date is required."),
    status: z.enum(["ACTIVE", "INACTIVE"]),
    teacherIds: z.array(z.string()).default([]),
    studentIds: z.array(z.string()).default([]),
  })
  .superRefine((value, ctx) => {
    if (value.startDate && value.endDate && value.endDate < value.startDate) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["endDate"],
        message: "End date cannot be before the start date.",
      });
    }
  });
