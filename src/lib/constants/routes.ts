import type { NavItem } from "@/types/entities";
import type { UserRole } from "@/types/auth";

export const APP_ROUTES = {
  home: "/",
  login: "/login",
  unauthorized: "/unauthorized",
  profile: "/profile",
  superAdminRoot: "/super-admin",
  superAdminDashboard: "/super-admin/dashboard",
  superAdminInstitutes: "/super-admin/institutes",
  superAdminInstituteCreate: "/super-admin/institutes/create",
  superAdminInstituteDetail: (id: number | string) => `/super-admin/institutes/${id}`,
  superAdminInstituteAdminCreate: "/super-admin/institute-admins/create",
  instituteAdminRoot: "/institute-admin",
  instituteAdminBatches: "/institute-admin/batches",
  adminAssessments: "/institute-admin/assessments",
  adminLiveClasses: "/institute-admin/live-classes",
  adminLiveClassesCreate: "/institute-admin/live-classes/create",
  adminLiveClassDetail: (sessionId: string) => `/institute-admin/live-classes/${sessionId}`,
  adminDashboard: "/dashboard",
  teachers: "/teachers",
  students: "/students",
  courses: "/courses",
  batches: "/batches",
  teacherDashboard: "/teacher/dashboard",
  teacherAssessments: "/teacher/assessments",
  teacherAssessmentCreate: "/teacher/assessments/create",
  teacherAssessmentDetail: (id: number | string) => `/teacher/assessments/${id}`,
  teacherAssessmentEdit: (id: number | string) => `/teacher/assessments/${id}/edit`,
  teacherAssessmentAnalytics: (id: number | string) => `/teacher/assessments/${id}/analytics`,
  teacherAssessmentSubmissions: (id: number | string) => `/teacher/assessments/${id}/submissions`,
  teacherAssessmentSubmissionDetail: (id: number | string, attemptId: number | string) =>
    `/teacher/assessments/${id}/submissions/${attemptId}`,
  teacherAssessmentAttemptEvaluate: (attemptId: number | string) =>
    `/teacher/assessment-attempts/${attemptId}/evaluate`,
  teacherLiveClasses: "/teacher/live-classes",
  teacherLiveClassDetail: (sessionId: string) => `/teacher/live-classes/${sessionId}`,
  teacherContent: "/teacher/content",
  teacherContentUpload: "/teacher/content/upload",
  teacherContentDetail: (id: number) => `/teacher/content/${id}`,
  teacherContentEdit: (id: number) => `/teacher/content/${id}/edit`,
  studentDashboard: "/student/dashboard",
  studentAssessments: "/student/assessments",
  studentAssessmentDetail: (id: number | string) => `/student/assessments/${id}`,
  studentAssessmentAttempt: (id: number | string) => `/student/assessments/${id}/attempt`,
  studentAssessmentSubmitted: (id: number | string) => `/student/assessments/${id}/submitted`,
  studentAssessmentResult: (id: number | string) => `/student/assessments/${id}/result`,
  studentResultByAttempt: (attemptId: number | string) => `/student/results/${attemptId}`,
  studentLiveClasses: "/student/live-classes",
  studentLiveClassDetail: (sessionId: string) => `/student/live-classes/${sessionId}`,
  studentRecordings: "/student/recordings",
  studentRecordingDetail: (recordingId: string) => `/student/recordings/${recordingId}`,
  studentCourses: "/student/courses",
  studentBatchContent: (batchId: number) => `/student/batches/${batchId}/content`,
  studentContentDetail: (id: number) => `/student/content/${id}`,
} as const;

export const SIDEBAR_NAV_ITEMS: NavItem[] = [
  { label: "Dashboard", href: APP_ROUTES.superAdminDashboard, roles: ["SUPER_ADMIN"] },
  {
    label: "Institutes",
    href: APP_ROUTES.superAdminInstitutes,
    matchStartsWith: [APP_ROUTES.superAdminInstitutes],
    roles: ["SUPER_ADMIN"],
  },
  {
    label: "Create Institute Admin",
    href: APP_ROUTES.superAdminInstituteAdminCreate,
    matchStartsWith: [APP_ROUTES.superAdminInstituteAdminCreate],
    roles: ["SUPER_ADMIN"],
  },
  { label: "Dashboard", href: APP_ROUTES.adminDashboard, roles: ["INSTITUTE_ADMIN", "MANAGER"] },
  { label: "Teachers", href: APP_ROUTES.teachers, roles: ["INSTITUTE_ADMIN", "MANAGER"] },
  { label: "Students", href: APP_ROUTES.students, roles: ["INSTITUTE_ADMIN", "MANAGER"] },
  { label: "Courses", href: APP_ROUTES.courses, roles: ["INSTITUTE_ADMIN", "MANAGER"] },
  {
    label: "Assessments",
    href: APP_ROUTES.adminAssessments,
    matchStartsWith: [APP_ROUTES.adminAssessments],
    roles: ["INSTITUTE_ADMIN", "MANAGER"],
  },
  {
    label: "Live Classes",
    href: APP_ROUTES.adminLiveClasses,
    matchStartsWith: [APP_ROUTES.adminLiveClasses],
    roles: ["INSTITUTE_ADMIN", "MANAGER"],
  },
  {
    label: "Batches",
    href: APP_ROUTES.batches,
    matchStartsWith: [APP_ROUTES.batches, APP_ROUTES.instituteAdminBatches],
    roles: ["INSTITUTE_ADMIN", "MANAGER"],
  },
  { label: "My Dashboard", href: APP_ROUTES.teacherDashboard, roles: ["TEACHER"] },
  {
    label: "Assessments",
    href: APP_ROUTES.teacherAssessments,
    matchStartsWith: [APP_ROUTES.teacherAssessments],
    roles: ["TEACHER"],
  },
  {
    label: "Live Classes",
    href: APP_ROUTES.teacherLiveClasses,
    matchStartsWith: [APP_ROUTES.teacherLiveClasses],
    roles: ["TEACHER"],
  },
  {
    label: "Content",
    href: APP_ROUTES.teacherContent,
    matchStartsWith: [APP_ROUTES.teacherContent],
    roles: ["TEACHER"],
  },
  { label: "My Dashboard", href: APP_ROUTES.studentDashboard, roles: ["STUDENT"] },
  {
    label: "Assessments",
    href: APP_ROUTES.studentAssessments,
    matchStartsWith: [APP_ROUTES.studentAssessments],
    roles: ["STUDENT"],
  },
  {
    label: "Live Classes",
    href: APP_ROUTES.studentLiveClasses,
    matchStartsWith: [APP_ROUTES.studentLiveClasses],
    roles: ["STUDENT"],
  },
  {
    label: "My Courses",
    href: APP_ROUTES.studentCourses,
    matchStartsWith: [APP_ROUTES.studentCourses, "/student/batches", "/student/content"],
    roles: ["STUDENT"],
  },
  {
    label: "Recordings",
    href: APP_ROUTES.studentRecordings,
    matchStartsWith: [APP_ROUTES.studentRecordings],
    roles: ["STUDENT"],
  },
  {
    label: "Profile",
    href: APP_ROUTES.profile,
    matchStartsWith: [APP_ROUTES.profile],
    roles: ["SUPER_ADMIN", "INSTITUTE_ADMIN", "MANAGER", "TEACHER", "STUDENT"],
  },
];

export function getDefaultRouteForRole(role?: UserRole | null) {
  switch (role) {
    case "SUPER_ADMIN":
      return APP_ROUTES.superAdminDashboard;
    case "INSTITUTE_ADMIN":
    case "MANAGER":
      return APP_ROUTES.adminDashboard;
    case "TEACHER":
      return APP_ROUTES.teacherDashboard;
    case "STUDENT":
      return APP_ROUTES.studentDashboard;
    default:
      return APP_ROUTES.login;
  }
}

function getAllowedRolesForPath(pathname: string) {
  return ROLE_ROUTE_ACCESS.find((route) => pathname === route.prefix || pathname.startsWith(`${route.prefix}/`))?.roles;
}

export function getSafePostLoginRoute(role: UserRole, requestedPath?: string | null) {
  if (!requestedPath || requestedPath === APP_ROUTES.login || !requestedPath.startsWith("/") || requestedPath.startsWith("//")) {
    return getDefaultRouteForRole(role);
  }

  const allowedRoles = getAllowedRolesForPath(requestedPath);

  if (!allowedRoles || allowedRoles.includes(role)) {
    return requestedPath;
  }

  return getDefaultRouteForRole(role);
}

export const ROLE_ROUTE_ACCESS: Array<{ prefix: string; roles: UserRole[] }> = [
  {
    prefix: APP_ROUTES.superAdminRoot,
    roles: ["SUPER_ADMIN"],
  },
  {
    prefix: APP_ROUTES.instituteAdminRoot,
    roles: ["INSTITUTE_ADMIN", "MANAGER"],
  },
  {
    prefix: APP_ROUTES.adminDashboard,
    roles: ["INSTITUTE_ADMIN", "MANAGER"],
  },
  {
    prefix: APP_ROUTES.teachers,
    roles: ["INSTITUTE_ADMIN", "MANAGER"],
  },
  {
    prefix: APP_ROUTES.students,
    roles: ["INSTITUTE_ADMIN", "MANAGER"],
  },
  {
    prefix: APP_ROUTES.courses,
    roles: ["INSTITUTE_ADMIN", "MANAGER"],
  },
  {
    prefix: APP_ROUTES.batches,
    roles: ["INSTITUTE_ADMIN", "MANAGER"],
  },
  {
    prefix: APP_ROUTES.profile,
    roles: ["SUPER_ADMIN", "INSTITUTE_ADMIN", "MANAGER", "TEACHER", "STUDENT"],
  },
  {
    prefix: "/teacher",
    roles: ["TEACHER"],
  },
  {
    prefix: "/student",
    roles: ["STUDENT"],
  },
];
