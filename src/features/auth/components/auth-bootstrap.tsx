"use client";

import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { AUTH_UNAUTHORIZED_EVENT } from "@/lib/constants/auth";
import { ApiClientError } from "@/lib/api/error";
import { useAuthStore } from "@/store/auth-store";
import { useAuthMeQuery } from "@/features/auth/api/use-auth-me-query";

export function AuthBootstrap({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const hydrateSession = useAuthStore((state) => state.hydrateSession);
  const logout = useAuthStore((state) => state.logout);
  const setUser = useAuthStore((state) => state.setUser);
  const accessToken = useAuthStore((state) => state.accessToken);
  const hasHydrated = useAuthStore((state) => state.hasHydrated);

  useEffect(() => {
    hydrateSession();
  }, [hydrateSession]);

  useEffect(() => {
    const handler = (event: Event) => {
      const customEvent = event as CustomEvent<{ message?: string }>;
      logout();
      queryClient.clear();
      toast.error(customEvent.detail?.message ?? "Your session has expired. Please sign in again.");
      router.replace("/login");
    };

    window.addEventListener(AUTH_UNAUTHORIZED_EVENT, handler as EventListener);

    return () => {
      window.removeEventListener(AUTH_UNAUTHORIZED_EVENT, handler as EventListener);
    };
  }, [logout, queryClient, router]);

  const authMeQuery = useAuthMeQuery({
    enabled: hasHydrated && Boolean(accessToken),
  });

  useEffect(() => {
    if (authMeQuery.data) {
      setUser(authMeQuery.data);
    }
  }, [authMeQuery.data, setUser]);

  useEffect(() => {
    if (authMeQuery.error instanceof ApiClientError && authMeQuery.error.status === 401) {
      logout();
      queryClient.clear();
      router.replace("/login");
    }
  }, [authMeQuery.error, logout, queryClient, router]);

  return <>{children}</>;
}
