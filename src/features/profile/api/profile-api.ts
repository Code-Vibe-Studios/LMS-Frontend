"use client";

import { apiClient } from "@/lib/api/axios";
import { API_ENDPOINTS } from "@/lib/api/endpoints";
import { normalizeEntity } from "@/lib/api/helpers";
import type { AuthStatus, UserRole } from "@/types/auth";
import type { ChangeMyPasswordPayload, UpdateMyProfilePayload, UserProfile } from "@/features/profile/types/profile";

function asRecord(value: unknown) {
  return value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : {};
}

function readRecord(value: Record<string, unknown>, keys: string[]) {
  for (const key of keys) {
    const candidate = value[key];

    if (candidate && typeof candidate === "object" && !Array.isArray(candidate)) {
      return candidate as Record<string, unknown>;
    }
  }

  return undefined;
}

function readString(value: Record<string, unknown>, keys: string[], fallback = "") {
  for (const key of keys) {
    const candidate = value[key];

    if (typeof candidate === "string" && candidate.trim()) {
      return candidate.trim();
    }
  }

  return fallback;
}

function readNullableString(value: Record<string, unknown>, keys: string[]) {
  for (const key of keys) {
    const candidate = value[key];

    if (typeof candidate === "string" && candidate.trim()) {
      return candidate.trim();
    }

    if (candidate === null) {
      return null;
    }
  }

  return undefined;
}

function readOptionalNumber(value: Record<string, unknown>, keys: string[]) {
  for (const key of keys) {
    const candidate = value[key];

    if (typeof candidate === "number" && Number.isFinite(candidate)) {
      return candidate;
    }

    if (typeof candidate === "string" && candidate.trim() && Number.isFinite(Number(candidate))) {
      return Number(candidate);
    }
  }

  return undefined;
}

function parseRole(value: string): UserRole {
  const normalized = value.trim().toUpperCase();

  if (
    normalized === "SUPER_ADMIN" ||
    normalized === "INSTITUTE_ADMIN" ||
    normalized === "MANAGER" ||
    normalized === "TEACHER"
  ) {
    return normalized;
  }

  return "STUDENT";
}

function parseStatus(value: string): AuthStatus | null {
  const normalized = value.trim().toUpperCase();

  if (normalized === "ACTIVE" || normalized === "INACTIVE") {
    return normalized;
  }

  return null;
}

function mapUserProfile(payload: unknown): UserProfile {
  const value = asRecord(normalizeEntity(payload));
  const institute = readRecord(value, ["institute", "instituteSummary", "tenant"]);
  const firstName = readString(value, ["firstName", "givenName"]);
  const lastName = readString(value, ["lastName", "familyName"]);
  const fullName = readString(value, ["fullName", "name"], `${firstName} ${lastName}`.trim());

  return {
    id: readOptionalNumber(value, ["id", "userId"]) ?? null,
    firstName,
    lastName,
    fullName,
    email: readString(value, ["email"]),
    phone:
      readNullableString(value, ["phone", "mobile", "mobileNumber", "contactNumber"]) ?? null,
    role: parseRole(readString(value, ["role", "userRole"], "STUDENT")),
    status: parseStatus(readString(value, ["status"], "")),
    instituteName:
      readNullableString(value, ["instituteName", "tenantName"]) ??
      (institute ? readNullableString(institute, ["name", "instituteName", "tenantName"]) ?? null : null),
  };
}

function readResponseMessage(payload: unknown, fallback: string) {
  const value = asRecord(payload);
  const nested = asRecord(value.data);
  const directMessage = typeof value.message === "string" && value.message.trim() ? value.message.trim() : undefined;
  const nestedMessage = typeof nested.message === "string" && nested.message.trim() ? nested.message.trim() : undefined;

  return directMessage ?? nestedMessage ?? fallback;
}

export const profileApi = {
  async getMyProfile() {
    const response = await apiClient.get(API_ENDPOINTS.profile.me);
    return mapUserProfile(response.data);
  },
  async updateMyProfile(payload: UpdateMyProfilePayload) {
    const response = await apiClient.put(API_ENDPOINTS.profile.me, {
      firstName: payload.firstName.trim(),
      lastName: payload.lastName.trim(),
    });

    return mapUserProfile(response.data);
  },
  async changeMyPassword(payload: ChangeMyPasswordPayload) {
    const response = await apiClient.put(API_ENDPOINTS.profile.changePassword, {
      currentPassword: payload.currentPassword,
      newPassword: payload.newPassword,
      confirmPassword: payload.confirmPassword,
    });

    return {
      message: readResponseMessage(response.data, "Password changed successfully."),
    };
  },
};
