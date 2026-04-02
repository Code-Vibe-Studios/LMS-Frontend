"use client";

import { useShallow } from "zustand/react/shallow";

import { useAuthStore } from "@/store/auth-store";

export function useAuthSession() {
  return useAuthStore(
    useShallow((state) => ({
      accessToken: state.accessToken,
      tokenType: state.tokenType,
      user: state.user,
      isAuthenticated: state.isAuthenticated,
      hasHydrated: state.hasHydrated,
    })),
  );
}

export function useCurrentUser() {
  return useAuthStore((state) => state.user);
}
