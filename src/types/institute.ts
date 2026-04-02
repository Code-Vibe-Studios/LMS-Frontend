import type { EntityStatus } from "@/types/common";

export interface InstituteReference {
  id: number;
  name: string;
  code: string;
  email: string;
  phone: string;
  address: string;
  status: EntityStatus;
}

export interface InstituteListItem {
  id: number;
  name: string;
  code: string;
  email: string;
  phone: string;
  status: EntityStatus;
  createdAt: string;
}

export interface Institute extends InstituteReference {
  createdAt: string;
  updatedAt: string;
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

export interface InstituteListParams {
  page: number;
  size: number;
  search?: string;
  status?: EntityStatus | "";
}
