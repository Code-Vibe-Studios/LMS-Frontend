"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

import { clearSessionCookies, setSessionCookies } from "@/lib/auth/cookies";
import type { AuthUser } from "@/types/auth";

interface AuthState {
  token: string | null;
  user: AuthUser | null;
  hasHydrated: boolean;
  setSession: (token: string, user: AuthUser) => void;
  clearSession: () => void;
  setHydrated: (value: boolean) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      hasHydrated: false,
      setSession: (token, user) => {
        setSessionCookies(token, user.role);
        set({ token, user, hasHydrated: true });
      },
      clearSession: () => {
        clearSessionCookies();
        set({ token: null, user: null, hasHydrated: true });
      },
      setHydrated: (value) => set({ hasHydrated: value }),
    }),
    {
      name: "lms-auth-store",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        token: state.token,
        user: state.user,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHydrated(true);
      },
    },
  ),
);
