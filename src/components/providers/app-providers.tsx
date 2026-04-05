"use client";

import { QueryClient, QueryClientProvider, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { Toaster } from "sonner";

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
      <SessionQuerySync />
      {children}
      <Toaster richColors position="top-right" />
    </QueryClientProvider>
  );
}

function SessionQuerySync() {
  const queryClient = useQueryClient();
  const { hasHydrated, token, user } = useAuthStore();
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
