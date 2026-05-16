"use client";

import { toast } from "sonner";

export interface EmailNotificationStatus {
  emailSent?: boolean;
  emailMessage?: string;
  emailErrors?: string[];
}

export interface WithEmailNotificationStatus {
  emailNotification?: EmailNotificationStatus;
}

export type EmailAware<T> = T & WithEmailNotificationStatus;

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : null;
}

function readBoolean(value: unknown) {
  if (typeof value === "boolean") {
    return value;
  }

  if (typeof value === "string") {
    const normalized = value.trim().toLowerCase();

    if (normalized === "true") {
      return true;
    }

    if (normalized === "false") {
      return false;
    }
  }

  return undefined;
}

function readString(value: unknown) {
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

function readStringArray(value: unknown) {
  if (Array.isArray(value)) {
    const items = value.map(readString).filter((item): item is string => Boolean(item));
    return items.length ? items : undefined;
  }

  const singleValue = readString(value);
  return singleValue ? [singleValue] : undefined;
}

function collectEmailCandidates(payload: unknown, candidates: Record<string, unknown>[] = [], seen = new WeakSet<object>()) {
  const record = asRecord(payload);

  if (!record || seen.has(record)) {
    return candidates;
  }

  seen.add(record);
  candidates.push(record);

  for (const key of ["emailNotification", "data", "item", "result"]) {
    collectEmailCandidates(record[key], candidates, seen);
  }

  return candidates;
}

export function getEmailNotificationStatus(payload: unknown): EmailNotificationStatus | undefined {
  const status: EmailNotificationStatus = {};

  for (const candidate of collectEmailCandidates(payload)) {
    status.emailSent ??= readBoolean(candidate.emailSent);
    status.emailMessage ??= readString(candidate.emailMessage);
    status.emailErrors ??= readStringArray(candidate.emailErrors);
  }

  return status.emailSent !== undefined || status.emailMessage || status.emailErrors?.length ? status : undefined;
}

export function withEmailNotificationStatus<T extends object>(entity: T, payload: unknown): EmailAware<T> {
  const emailNotification = getEmailNotificationStatus(payload);

  return emailNotification
    ? {
        ...entity,
        emailNotification,
      }
    : entity;
}

function trimTrailingPeriod(message: string) {
  return message.trim().replace(/[.]+$/, "");
}

function buildEmailFailureMessage(actionSuccessMessage: string, emailMessage?: string, fallback?: string) {
  if (emailMessage) {
    return `${actionSuccessMessage.trim()} ${emailMessage}`;
  }

  return fallback ?? `${trimTrailingPeriod(actionSuccessMessage)}, but email notification could not be sent.`;
}

export function showEmailAwareSuccessToast(
  payload: WithEmailNotificationStatus | undefined | null,
  messages: {
    success: string;
    emailSuccess?: string;
    emailFailure?: string;
  },
) {
  const emailNotification = payload?.emailNotification ?? getEmailNotificationStatus(payload);

  if (emailNotification?.emailSent === false) {
    toast.warning(
      buildEmailFailureMessage(messages.success, emailNotification.emailMessage, messages.emailFailure),
    );
    return;
  }

  toast.success(emailNotification?.emailMessage ?? messages.emailSuccess ?? messages.success);
}
