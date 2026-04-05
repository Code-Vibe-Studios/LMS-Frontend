export const API_ENDPOINTS = {
  auth: {
    login: "/api/v1/auth/login",
  },
  dashboard: {
    teacherBatches: "/api/v1/teacher/batches",
    studentBatches: "/api/v1/student/batches",
  },
  content: {
    teacher: {
      root: "/api/v1/teacher/content",
      detail: (id: number) => `/api/v1/teacher/content/${id}`,
      uploadInit: "/api/v1/teacher/content/upload-init",
      completeUpload: (id: number) => `/api/v1/teacher/content/${id}/complete-upload`,
      publish: (id: number) => `/api/v1/teacher/content/${id}/publish`,
      unpublish: (id: number) => `/api/v1/teacher/content/${id}/unpublish`,
      archive: (id: number) => `/api/v1/teacher/content/${id}/archive`,
      reorder: "/api/v1/teacher/content/reorder",
    },
    student: {
      root: "/api/v1/student/content",
      detail: (id: number) => `/api/v1/student/content/${id}`,
      accessUrl: (id: number) => `/api/v1/student/content/${id}/access-url`,
      progress: (id: number) => `/api/v1/student/content/${id}/progress`,
    },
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
