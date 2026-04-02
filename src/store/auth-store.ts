"use client";

import { create } from "zustand";

import { clearAuthArtifacts, getStoredAuthSession, setStoredAuthSession, syncAuthCookies } from "@/lib/auth/storage";
import type { AuthSession, UserProfile } from "@/types/auth";

interface AuthState {
  accessToken: string | null;
  tokenType: string | null;
  user: UserProfile | null;
  isAuthenticated: boolean;
  hasHydrated: boolean;
  login: (session: AuthSession) => void;
  logout: () => void;
  hydrateSession: () => void;
  setUser: (user: UserProfile) => void;
}

const clearState = {
  accessToken: null,
  tokenType: null,
  user: null,
  isAuthenticated: false,
};

export const useAuthStore = create<AuthState>((set) => ({
  ...clearState,
  hasHydrated: false,
  login: (session) => {
    setStoredAuthSession(session);
    syncAuthCookies(session);
    set({
      accessToken: session.accessToken,
      tokenType: session.tokenType,
      user: session.user,
      isAuthenticated: true,
    });
  },
  logout: () => {
    clearAuthArtifacts();
    set(clearState);
  },
  hydrateSession: () => {
    const session = getStoredAuthSession();

    if (session?.accessToken) {
      syncAuthCookies(session);
      set({
        accessToken: session.accessToken,
        tokenType: session.tokenType,
        user: session.user,
        isAuthenticated: true,
        hasHydrated: true,
      });
      return;
    }

    clearAuthArtifacts();
    set({
      ...clearState,
      hasHydrated: true,
    });
  },
  setUser: (user) =>
    set((state) => {
      if (!state.accessToken || !state.tokenType) {
        return state;
      }

      const session: AuthSession = {
        accessToken: state.accessToken,
        tokenType: state.tokenType,
        user,
      };

      setStoredAuthSession(session);
      syncAuthCookies(session);

      return {
        user,
        isAuthenticated: true,
      };
    }),
}));
