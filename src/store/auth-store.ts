"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

import { clearSessionCookies, setSessionCookies } from "@/lib/auth/cookies";
import type { AuthUser } from "@/types/auth";

interface AuthState {
  token: string | null;
  tokenType: "Bearer" | null;
  user: AuthUser | null;
  hasHydrated: boolean;
  isRestoringSession: boolean;
  setSession: (token: string, user: AuthUser, tokenType?: "Bearer") => void;
  updateUserName: (firstName: string, lastName: string) => void;
  clearSession: () => void;
  markHydrated: () => void;
  finishSessionRestore: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      token: null,
      tokenType: null,
      user: null,
      hasHydrated: false,
      isRestoringSession: false,
      setSession: (token, user, tokenType = "Bearer") => {
        setSessionCookies(token, user.role);
        set({ token, tokenType, user, hasHydrated: true, isRestoringSession: false });
      },
      updateUserName: (firstName, lastName) =>
        set((state) => {
          if (!state.user) {
            return state;
          }

          const normalizedFirstName = firstName.trim();
          const normalizedLastName = lastName.trim();
          const fullName = `${normalizedFirstName} ${normalizedLastName}`.trim();

          return {
            ...state,
            user: {
              ...state.user,
              firstName: normalizedFirstName,
              lastName: normalizedLastName,
              fullName,
            },
          };
        }),
      clearSession: () => {
        clearSessionCookies();
        set({ token: null, tokenType: null, user: null, hasHydrated: true, isRestoringSession: false });
      },
      markHydrated: () => set({ hasHydrated: true, isRestoringSession: Boolean(get().token) }),
      finishSessionRestore: () => set({ isRestoringSession: false }),
    }),
    {
      name: "lms-auth-store",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        token: state.token,
        tokenType: state.tokenType,
        user: state.user,
      }),
      onRehydrateStorage: () => (state) => {
        state?.markHydrated();
      },
    },
  ),
);
