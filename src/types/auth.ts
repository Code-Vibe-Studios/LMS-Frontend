import type { EntityStatus, UserRole } from "@/types/common";
import type { InstituteReference } from "@/types/institute";

export interface UserProfile {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  role: UserRole;
  status: EntityStatus;
  institute?: InstituteReference | null;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface LoginResponseData {
  accessToken: string;
  tokenType: string;
  user: UserProfile;
}

export interface AuthMeResponseData {
  user: UserProfile;
}

export interface AuthSession {
  accessToken: string;
  tokenType: string;
  user: UserProfile;
}
