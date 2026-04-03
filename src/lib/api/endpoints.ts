export const API_ENDPOINTS = {
  auth: {
    login: "/api/v1/auth/login",
  },
  dashboard: {
    teacherBatches: "/api/v1/teacher/batches",
    studentBatches: "/api/v1/student/batches",
  },
  teachers: {
    root: "/api/v1/institute-admin/teachers",
    status: (id: number) => `/api/v1/institute-admin/teachers/${id}/status`,
  },
  students: {
    root: "/api/v1/institute-admin/students",
  },
  courses: {
    root: "/api/v1/institute-admin/courses",
    detail: (id: number) => `/api/v1/institute-admin/courses/${id}`,
  },
  batches: {
    root: "/api/v1/institute-admin/batches",
    teachers: (id: number) => `/api/v1/institute-admin/batches/${id}/teachers`,
    teacher: (batchId: number, teacherId: number) => `/api/v1/institute-admin/batches/${batchId}/teachers/${teacherId}`,
    students: (id: number) => `/api/v1/institute-admin/batches/${id}/students`,
    student: (batchId: number, studentId: number) => `/api/v1/institute-admin/batches/${batchId}/students/${studentId}`,
  },
} as const;
