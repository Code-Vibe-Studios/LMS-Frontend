import type { NavItem } from "@/types/entities";
import type { UserRole } from "@/types/auth";

export const APP_ROUTES = {
  home: "/",
  login: "/login",
  unauthorized: "/unauthorized",
  instituteAdminRoot: "/institute-admin",
  instituteAdminBatches: "/institute-admin/batches",
  adminDashboard: "/dashboard",
  teachers: "/teachers",
  students: "/students",
  courses: "/courses",
  batches: "/batches",
  teacherDashboard: "/teacher/dashboard",
  studentDashboard: "/student/dashboard",
} as const;

export const SIDEBAR_NAV_ITEMS: NavItem[] = [
  { label: "Dashboard", href: APP_ROUTES.adminDashboard, roles: ["INSTITUTE_ADMIN"] },
  { label: "Teachers", href: APP_ROUTES.teachers, roles: ["INSTITUTE_ADMIN"] },
  { label: "Students", href: APP_ROUTES.students, roles: ["INSTITUTE_ADMIN"] },
  { label: "Courses", href: APP_ROUTES.courses, roles: ["INSTITUTE_ADMIN"] },
  {
    label: "Batches",
    href: APP_ROUTES.batches,
    matchStartsWith: [APP_ROUTES.batches, APP_ROUTES.instituteAdminBatches],
    roles: ["INSTITUTE_ADMIN"],
  },
  { label: "My Dashboard", href: APP_ROUTES.teacherDashboard, roles: ["TEACHER"] },
  { label: "My Dashboard", href: APP_ROUTES.studentDashboard, roles: ["STUDENT"] },
];

export function getDefaultRouteForRole(role?: UserRole | null) {
  switch (role) {
    case "INSTITUTE_ADMIN":
      return APP_ROUTES.adminDashboard;
    case "TEACHER":
      return APP_ROUTES.teacherDashboard;
    case "STUDENT":
      return APP_ROUTES.studentDashboard;
    default:
      return APP_ROUTES.login;
  }
}

export const ROLE_ROUTE_ACCESS: Array<{ prefix: string; roles: UserRole[] }> = [
  {
    prefix: APP_ROUTES.instituteAdminRoot,
    roles: ["INSTITUTE_ADMIN"],
  },
  {
    prefix: APP_ROUTES.adminDashboard,
    roles: ["INSTITUTE_ADMIN"],
  },
  {
    prefix: APP_ROUTES.teachers,
    roles: ["INSTITUTE_ADMIN"],
  },
  {
    prefix: APP_ROUTES.students,
    roles: ["INSTITUTE_ADMIN"],
  },
  {
    prefix: APP_ROUTES.courses,
    roles: ["INSTITUTE_ADMIN"],
  },
  {
    prefix: APP_ROUTES.batches,
    roles: ["INSTITUTE_ADMIN"],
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
