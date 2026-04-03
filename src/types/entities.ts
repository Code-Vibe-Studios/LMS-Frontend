import type { UserRole } from "@/types/auth";

export type EntityStatus = "ACTIVE" | "INACTIVE";
export type CourseStatus = "DRAFT" | "PUBLISHED";

export interface SummaryMetric {
  label: string;
  value: number;
  trend?: string;
}

export interface Teacher {
  id: number;
  firstName: string;
  lastName: string;
  fullName: string;
  email: string;
  phone: string;
  status: EntityStatus;
}

export interface Student {
  id: number;
  firstName: string;
  lastName: string;
  fullName: string;
  email: string;
  phone: string;
  status: EntityStatus;
}

export interface Course {
  id: number;
  title: string;
  description: string;
  category: string;
  thumbnailUrl?: string | null;
  status: CourseStatus;
  createdAt?: string;
  updatedAt?: string;
}

export interface CourseSummary {
  id: number;
  title: string;
  category: string;
  status: CourseStatus;
}

export interface Batch {
  id: number;
  name: string;
  startDate: string;
  endDate: string;
  status: EntityStatus;
  course: CourseSummary;
  assignedTeachersCount: number;
  assignedStudentsCount: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface AdminDashboardSummary {
  metrics: SummaryMetric[];
  recentBatches: Batch[];
  recentCourses: Course[];
}

export interface TeacherDashboardSummary {
  metrics: SummaryMetric[];
  assignedBatches: Batch[];
}

export interface StudentDashboardSummary {
  metrics: SummaryMetric[];
  assignedBatches: Batch[];
  assignedCourses: Course[];
}

export interface NavItem {
  label: string;
  href: string;
  matchStartsWith?: string;
  roles: UserRole[];
}

export interface SelectionOption {
  value: string;
  label: string;
  description?: string | null;
}
