"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";

import { LoadingState } from "@/components/shared/loading-state";
import { ROLE_HOME_PATHS } from "@/lib/constants/auth";
import { useAuthSession } from "@/hooks/use-auth";
import type { UserRole } from "@/types/common";

interface RoleGuardProps {
  allowedRoles: UserRole[];
  children: React.ReactNode;
}

export function RoleGuard({ allowedRoles, children }: RoleGuardProps) {
  const { hasHydrated, isAuthenticated, user } = useAuthSession();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (!hasHydrated) {
      return;
    }

    if (!isAuthenticated || !user) {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
      return;
    }

    if (!allowedRoles.includes(user.role)) {
      router.replace(ROLE_HOME_PATHS[user.role]);
    }
  }, [allowedRoles, hasHydrated, isAuthenticated, pathname, router, user]);

  if (!hasHydrated) {
    return <LoadingState title="Restoring session" description="Checking your authentication state." />;
  }

  if (!isAuthenticated || !user || !allowedRoles.includes(user.role)) {
    return <LoadingState title="Redirecting" description="Taking you to the appropriate workspace." />;
  }

  return <>{children}</>;
}

export function ProtectedRoute({ allowedRoles, children }: RoleGuardProps) {
  return <RoleGuard allowedRoles={allowedRoles}>{children}</RoleGuard>;
}
