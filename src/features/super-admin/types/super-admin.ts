import type { EntityStatus, SummaryMetric } from "@/types/entities";

export interface SuperAdminDashboardSummary {
  metrics: SummaryMetric[];
}

export interface InstituteListFilters {
  page?: number;
  size?: number;
  search?: string;
  status?: EntityStatus | "";
}

export interface InstituteListItem {
  id: number;
  name: string;
  code: string;
  email: string;
  phone: string;
  status: EntityStatus;
  createdAt?: string;
  updatedAt?: string;
}

export interface Institute extends InstituteListItem {
  address: string;
}

export interface CreateInstitutePayload {
  name: string;
  code: string;
  email: string;
  phone: string;
  address: string;
  status: EntityStatus;
}

export interface UpdateInstituteStatusPayload {
  status: EntityStatus;
}

export interface CreateInstituteAdminPayload {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  password: string;
  instituteId: number;
  status: EntityStatus;
}

export interface SuperAdminUserSummary {
  id: number;
  firstName?: string;
  lastName?: string;
  email: string;
  phone?: string;
  role?: string;
  status?: EntityStatus;
}
