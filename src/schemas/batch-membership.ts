import { z } from "zod";

export const addTeachersSchema = z
  .object({
    teacherIds: z.array(z.string()).min(1, "Select at least one teacher."),
  })
  .transform((value) => ({
    teacherIds: value.teacherIds.map((teacherId) => Number(teacherId)),
  }));

export const addStudentsSchema = z
  .object({
    studentIds: z.array(z.string()).min(1, "Select at least one student."),
  })
  .transform((value) => ({
    studentIds: value.studentIds.map((studentId) => Number(studentId)),
  }));
