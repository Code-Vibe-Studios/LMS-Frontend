"use client";

import { useEffect } from "react";
import type { ReactNode } from "react";
import { useRouter } from "next/navigation";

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
  const router = useRouter();
  const { hasHydrated, user } = useAuthStore();

  useEffect(() => {
    if (!hasHydrated) {
      return;
    }

    if (!user) {
      router.replace(APP_ROUTES.login);
      return;
    }

    if (!allowedRoles.includes(user.role)) {
      router.replace(getDefaultRouteForRole(user.role));
    }
  }, [allowedRoles, hasHydrated, router, user]);

  if (!hasHydrated || !user || !allowedRoles.includes(user.role)) {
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
