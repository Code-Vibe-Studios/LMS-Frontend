"use client";

import Cookies from "js-cookie";

import { AUTH_COOKIE_KEYS, AUTH_STORAGE_KEY } from "@/lib/constants/auth";
import type { AuthSession } from "@/types/auth";

export function getStoredAuthSession(): AuthSession | null {
  if (typeof window === "undefined") {
    return null;
  }

  const raw = window.localStorage.getItem(AUTH_STORAGE_KEY);

  if (!raw) {
    return null;
  }

  try {
    return JSON.parse(raw) as AuthSession;
  } catch {
    return null;
  }
}

export function setStoredAuthSession(session: AuthSession) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session));
}

export function clearStoredAuthSession() {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.removeItem(AUTH_STORAGE_KEY);
}

export function syncAuthCookies(session: AuthSession | null) {
  if (typeof document === "undefined") {
    return;
  }

  const isSecureContext = window.location.protocol === "https:";

  if (!session) {
    Cookies.remove(AUTH_COOKIE_KEYS.token);
    Cookies.remove(AUTH_COOKIE_KEYS.role);
    return;
  }

  Cookies.set(AUTH_COOKIE_KEYS.token, session.accessToken, {
    sameSite: "lax",
    secure: isSecureContext,
  });
  Cookies.set(AUTH_COOKIE_KEYS.role, session.user.role, {
    sameSite: "lax",
    secure: isSecureContext,
  });
}

export function clearAuthArtifacts() {
  clearStoredAuthSession();
  syncAuthCookies(null);
}
