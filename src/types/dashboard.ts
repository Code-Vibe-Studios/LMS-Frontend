import type { UserProfile } from "@/types/auth";
import type { InstituteReference } from "@/types/institute";

export interface SuperAdminDashboardSummary {
  totalInstitutes: number;
  activeInstitutes: number;
  inactiveInstitutes: number;
  totalInstituteAdmins: number;
}

export interface InstituteAdminDashboardSummary {
  teachersCount: number;
  studentsCount: number;
  coursesCount: number;
  batchesCount: number;
}

export interface InstituteAdminDashboardData {
  user: UserProfile;
  institute: InstituteReference | null;
  summary: InstituteAdminDashboardSummary;
}
