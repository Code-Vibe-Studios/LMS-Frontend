export interface TeacherFormValues {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  password: string;
  role?: "TEACHER" | "MANAGER";
  status: "ACTIVE" | "INACTIVE";
}

export interface StudentFormValues {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  password: string;
  status: "ACTIVE" | "INACTIVE";
}

export interface CourseFormValues {
  title: string;
  description: string;
  category: string;
  thumbnailUrl?: string;
  status: "DRAFT" | "PUBLISHED";
}

export interface BatchFormValues {
  name: string;
  courseId: string;
  startDate: string;
  endDate: string;
  status: "ACTIVE" | "INACTIVE";
}

export interface AddTeachersFormValues {
  teacherIds: number[];
}

export interface AddStudentsFormValues {
  studentIds: number[];
}
