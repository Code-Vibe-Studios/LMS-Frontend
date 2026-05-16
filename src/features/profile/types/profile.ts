import type { AuthStatus, UserRole } from "@/types/auth";

export interface UserProfile {
  id?: number | null;
  firstName: string;
  lastName: string;
  fullName: string;
  email: string;
  phone: string | null;
  role: UserRole;
  status: AuthStatus | null;
  instituteName: string | null;
}

export interface UpdateMyProfilePayload {
  firstName: string;
  lastName: string;
}

export interface ChangeMyPasswordPayload {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}
