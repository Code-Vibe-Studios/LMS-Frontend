"use client";

import { QueryClient, QueryClientProvider, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Toaster } from "sonner";

import { authService } from "@/lib/api/services";
import { APP_ROUTES } from "@/lib/constants/routes";
import { useAuthStore } from "@/store/auth-store";

export function AppProviders({ children }: { children: ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            retry: 1,
            staleTime: 30_000,
            refetchOnWindowFocus: false,
          },
        },
      }),
  );

  return (
    <QueryClientProvider client={queryClient}>
      <SessionAuthBootstrap />
      <SessionQuerySync />
      {children}
      <Toaster richColors position="top-right" />
    </QueryClientProvider>
  );
}

function SessionAuthBootstrap() {
  const pathname = usePathname();
  const router = useRouter();
  const restoreAttemptTokenRef = useRef<string | null>(null);
  const clearSession = useAuthStore((state) => state.clearSession);
  const finishSessionRestore = useAuthStore((state) => state.finishSessionRestore);
  const hasHydrated = useAuthStore((state) => state.hasHydrated);
  const isRestoringSession = useAuthStore((state) => state.isRestoringSession);
  const setSession = useAuthStore((state) => state.setSession);
  const token = useAuthStore((state) => state.token);
  const tokenType = useAuthStore((state) => state.tokenType);

  useEffect(() => {
    if (!token) {
      restoreAttemptTokenRef.current = null;
    }
  }, [token]);

  useEffect(() => {
    if (!hasHydrated || !token || !isRestoringSession || restoreAttemptTokenRef.current === token) {
      return;
    }

    let cancelled = false;
    restoreAttemptTokenRef.current = token;

    void authService
      .getCurrentUser({ skipAuthRedirect: true })
      .then((user) => {
        if (cancelled) {
          return;
        }

        setSession(token, user, tokenType ?? "Bearer");
      })
      .catch((error) => {
        if (cancelled) {
          return;
        }

        restoreAttemptTokenRef.current = null;

        if (axios.isAxiosError(error) && error.response?.status === 401) {
          clearSession();

          if (pathname !== APP_ROUTES.login) {
            router.replace(`${APP_ROUTES.login}?reason=expired`);
          }

          return;
        }

        finishSessionRestore();
      });

    return () => {
      cancelled = true;
    };
  }, [clearSession, hasHydrated, isRestoringSession, pathname, router, setSession, token, tokenType]);

  return null;
}

function SessionQuerySync() {
  const queryClient = useQueryClient();
  const hasHydrated = useAuthStore((state) => state.hasHydrated);
  const token = useAuthStore((state) => state.token);
  const user = useAuthStore((state) => state.user);
  const previousSessionKeyRef = useRef<string | null>(null);
  const sessionKey = hasHydrated && token && user ? `${user.id}:${user.role}:${token}` : "anonymous";

  useEffect(() => {
    if (!hasHydrated) {
      return;
    }

    if (previousSessionKeyRef.current === null) {
      previousSessionKeyRef.current = sessionKey;
      return;
    }

    if (previousSessionKeyRef.current !== sessionKey) {
      queryClient.clear();
      previousSessionKeyRef.current = sessionKey;
    }
  }, [hasHydrated, queryClient, sessionKey]);

  return null;
}
