"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

import { LoadingState } from "@/components/shared/loading-state";
import { ROLE_HOME_PATHS } from "@/lib/constants/auth";
import { useAuthSession } from "@/hooks/use-auth";

export function GuestGuard({ children }: { children: React.ReactNode }) {
  const { hasHydrated, isAuthenticated, user } = useAuthSession();
  const router = useRouter();

  useEffect(() => {
    if (!hasHydrated || !isAuthenticated || !user) {
      return;
    }

    router.replace(ROLE_HOME_PATHS[user.role]);
  }, [hasHydrated, isAuthenticated, router, user]);

  if (!hasHydrated) {
    return <LoadingState title="Preparing sign in" description="Checking your current session." />;
  }

  if (isAuthenticated && user) {
    return <LoadingState title="Redirecting" description="Opening your workspace." />;
  }

  return <>{children}</>;
}
