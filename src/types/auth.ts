export type UserRole = "SUPER_ADMIN" | "INSTITUTE_ADMIN" | "TEACHER" | "STUDENT";

export interface AuthUser {
  id: number;
  fullName: string;
  email: string;
  role: UserRole;
  instituteName?: string | null;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface LoginResponse {
  accessToken: string;
  user: AuthUser;
}
