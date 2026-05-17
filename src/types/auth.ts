export type UserRole = "SUPER_ADMIN" | "INSTITUTE_ADMIN" | "MANAGER" | "TEACHER" | "STUDENT";
export type AuthStatus = "ACTIVE" | "INACTIVE";

export interface AuthUser {
  id: number;
  firstName: string;
  lastName: string;
  fullName: string;
  email: string;
  phone: string | null;
  role: UserRole;
  status: AuthStatus;
  instituteName?: string | null;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface LoginResponse {
  accessToken: string;
  tokenType: "Bearer";
  user: AuthUser;
}
