export const API_ENDPOINTS = {
  auth: {
    login: "/api/v1/auth/login",
    me: "/api/v1/auth/me",
  },
  profile: {
    me: "/api/v1/profile/me",
    changePassword: "/api/v1/profile/change-password",
  },
  superAdmin: {
    dashboard: "/api/v1/super-admin/dashboard",
    institutes: {
      root: "/api/v1/super-admin/institutes",
      detail: (id: number) => `/api/v1/super-admin/institutes/${id}`,
      status: (id: number) => `/api/v1/super-admin/institutes/${id}/status`,
    },
    instituteAdmins: {
      root: "/api/v1/super-admin/institute-admins",
    },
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
  liveClasses: {
    instituteAdmin: {
      root: "/api/v1/institute-admin/live-classes",
      detail: (id: string) => `/api/v1/institute-admin/live-classes/${id}`,
      cancel: (id: string) => `/api/v1/institute-admin/live-classes/${id}/cancel`,
      end: (id: string) => `/api/v1/institute-admin/live-classes/${id}/end`,
      attendance: (id: string) => `/api/v1/institute-admin/live-classes/${id}/attendance.xlsx`,
    },
    teacher: {
      root: "/api/v1/teacher/live-classes",
      detail: (id: string) => `/api/v1/teacher/live-classes/${id}`,
      meeting: (id: string) => `/api/v1/teacher/live-classes/${id}/meeting-payload`,
      start: (id: string) => `/api/v1/teacher/live-classes/${id}/start`,
      end: (id: string) => `/api/v1/teacher/live-classes/${id}/end`,
      events: (id: string) => `/api/v1/teacher/live-classes/${id}/events`,
      recordingEvents: (id: string) => `/api/v1/teacher/live-classes/${id}/recording-events`,
    },
    student: {
      root: "/api/v1/student/live-classes",
      detail: (id: string) => `/api/v1/student/live-classes/${id}`,
      meeting: (id: string) => `/api/v1/student/live-classes/${id}/meeting-payload`,
      join: (id: string) => `/api/v1/student/live-classes/${id}/join`,
      leave: (id: string) => `/api/v1/student/live-classes/${id}/leave`,
      recordingsRoot: "/api/v1/student/recordings",
      recording: (id: string) => `/api/v1/student/recordings/${id}`,
      playbackUrl: (id: string) => `/api/v1/student/recordings/${id}/playback-url`,
    },
  },
  assessments: {
    teacher: {
      root: "/api/v1/teacher/assessments",
      detail: (id: number | string) => `/api/v1/teacher/assessments/${id}`,
      duplicate: (id: number | string) => `/api/v1/teacher/assessments/${id}/duplicate`,
      publish: (id: number | string) => `/api/v1/teacher/assessments/${id}/publish`,
      close: (id: number | string) => `/api/v1/teacher/assessments/${id}/close`,
      archive: (id: number | string) => `/api/v1/teacher/assessments/${id}/archive`,
      analytics: (id: number | string) => `/api/v1/teacher/assessments/${id}/analytics`,
      submissions: (id: number | string) => `/api/v1/teacher/assessments/${id}/submissions`,
      submissionDetail: (id: number | string, attemptId: number | string) =>
        `/api/v1/teacher/assessments/${id}/submissions/${attemptId}`,
      evaluateSubmission: (id: number | string, attemptId: number | string) =>
        `/api/v1/teacher/assessments/${id}/submissions/${attemptId}/evaluation`,
      finalizeEvaluation: (id: number | string, attemptId: number | string) =>
        `/api/v1/teacher/assessments/${id}/submissions/${attemptId}/finalize-evaluation`,
      publishResult: (id: number | string, attemptId: number | string) =>
        `/api/v1/teacher/assessments/${id}/submissions/${attemptId}/result/publish`,
      reminderEvaluators: (id: number | string) => `/api/v1/teacher/assessments/${id}/submissions/reminders`,
      releaseResults: (id: number | string) => `/api/v1/teacher/assessments/${id}/results/release`,
    },
    teacherAttempts: {
      detail: (attemptId: number | string) => `/api/v1/teacher/assessment-attempts/${attemptId}`,
      evaluate: (attemptId: number | string) => `/api/v1/teacher/assessment-attempts/${attemptId}/evaluation`,
      finalizeEvaluation: (attemptId: number | string) =>
        `/api/v1/teacher/assessment-attempts/${attemptId}/finalize-evaluation`,
      publishResult: (attemptId: number | string) =>
        `/api/v1/teacher/assessment-attempts/${attemptId}/result/publish`,
    },
    student: {
      root: "/api/v1/student/assessments",
      detail: (id: number | string) => `/api/v1/student/assessments/${id}`,
      startAttempt: (id: number | string) => `/api/v1/student/assessments/${id}/attempts/start`,
      currentAttempt: (id: number | string) => `/api/v1/student/assessments/${id}/attempts/current`,
      saveAnswer: (id: number | string, attemptId: number | string) =>
        `/api/v1/student/assessments/${id}/attempts/${attemptId}/answers`,
      submitAttempt: (id: number | string, attemptId: number | string) =>
        `/api/v1/student/assessments/${id}/attempts/${attemptId}/submit`,
      result: (id: number | string) => `/api/v1/student/assessments/${id}/result`,
      attemptDetail: (attemptId: number | string) => `/api/v1/student/assessment-attempts/${attemptId}`,
      resultByAttempt: (attemptId: number | string) => `/api/v1/student/results/${attemptId}`,
    },
    instituteAdmin: {
      root: "/api/v1/institute-admin/assessments",
      detail: (id: number | string) => `/api/v1/institute-admin/assessments/${id}`,
      analytics: "/api/v1/institute-admin/assessments/analytics",
    },
  },
  teachers: {
    root: "/api/v1/institute-admin/teachers",
    status: (id: number) => `/api/v1/institute-admin/teachers/${id}/status`,
  },
  managers: {
    root: "/api/v1/institute-admin/managers",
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
