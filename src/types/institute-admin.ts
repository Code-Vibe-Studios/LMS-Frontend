import type { EntityStatus } from "@/types/common";
import type { UserProfile } from "@/types/auth";

export interface CreateInstituteAdminPayload {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  password: string;
  instituteId: number;
  status: EntityStatus;
}

export interface UpdateInstituteAdminProfilePayload {
  firstName: string;
  lastName: string;
  phone: string;
}

export type InstituteAdminProfile = UserProfile;
