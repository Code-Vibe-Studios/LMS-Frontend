"use client";

import { useEffect } from "react";
import type { ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";

import { getDefaultRouteForRole, APP_ROUTES } from "@/lib/constants/routes";
import { useAuthStore } from "@/store/auth-store";
import type { UserRole } from "@/types/auth";

export function RoleGate({
  allowedRoles,
  children,
}: {
  allowedRoles: UserRole[];
  children: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const hasHydrated = useAuthStore((state) => state.hasHydrated);
  const isRestoringSession = useAuthStore((state) => state.isRestoringSession);
  const user = useAuthStore((state) => state.user);

  useEffect(() => {
    if (!hasHydrated || isRestoringSession) {
      return;
    }

    if (!user) {
      if (pathname !== APP_ROUTES.login) {
        router.replace(APP_ROUTES.login);
      }
      return;
    }

    if (!allowedRoles.includes(user.role)) {
      const fallbackRoute = getDefaultRouteForRole(user.role);

      if (pathname !== fallbackRoute) {
        router.replace(fallbackRoute);
      }
    }
  }, [allowedRoles, hasHydrated, isRestoringSession, pathname, router, user]);

  if (!hasHydrated || isRestoringSession || !user || !allowedRoles.includes(user.role)) {
    return (
      <div className="flex min-h-screen items-center justify-center px-6">
        <div className="surface-card rounded-3xl border border-white/60 px-8 py-10 text-center">
          <p className="font-display text-2xl text-ink-900">Checking access</p>
          <p className="mt-2 text-sm text-ink-500">Making sure you land in the right workspace.</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
