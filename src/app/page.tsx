"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";

import { getDefaultRouteForRole } from "@/lib/constants/routes";
import { useAuthStore } from "@/store/auth-store";

export default function HomePage() {
  const pathname = usePathname();
  const router = useRouter();
  const hasHydrated = useAuthStore((state) => state.hasHydrated);
  const isRestoringSession = useAuthStore((state) => state.isRestoringSession);
  const user = useAuthStore((state) => state.user);

  useEffect(() => {
    if (!hasHydrated || isRestoringSession) {
      return;
    }

    const nextRoute = getDefaultRouteForRole(user?.role);

    if (pathname !== nextRoute) {
      router.replace(nextRoute);
    }
  }, [hasHydrated, isRestoringSession, pathname, router, user?.role]);

  return (
    <main className="flex min-h-screen items-center justify-center px-6">
      <div className="surface-card rounded-3xl border border-white/60 px-8 py-10 text-center">
        <p className="font-display text-2xl text-ink-900">Launching your LMS console</p>
        <p className="mt-2 text-sm text-ink-500">Routing you to the right workspace for your role.</p>
      </div>
    </main>
  );
}
