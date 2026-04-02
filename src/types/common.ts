export type UserRole = "SUPER_ADMIN" | "INSTITUTE_ADMIN" | "TEACHER" | "STUDENT";

export type EntityStatus = "ACTIVE" | "INACTIVE";

export interface SelectOption {
  label: string;
  value: string;
}
