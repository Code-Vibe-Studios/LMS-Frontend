"use client";

import type { ReactNode } from "react";

import { Sidebar } from "@/components/layout/sidebar";
import { StatusPill } from "@/components/ui/status-pill";
import { useAuthStore } from "@/store/auth-store";

export function AppShell({ children }: { children: ReactNode }) {
  const user = useAuthStore((state) => state.user);

  if (!user) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen px-4 py-4 sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-[1500px] flex-col gap-6 lg:flex-row">
        <Sidebar role={user.role} />
        <div className="min-w-0 flex-1 space-y-6">
          <div className="surface-card flex flex-col gap-4 rounded-[30px] border border-white/60 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-ink-400">Workspace</p>
              <p className="mt-2 text-lg font-semibold text-ink-900">
                {user.role === "SUPER_ADMIN" ? "Platform workspace" : user.instituteName ?? "Institute workspace"}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <StatusPill
                label={user.role.replace("_", " ")}
                tone={
                  user.role === "SUPER_ADMIN" || user.role === "INSTITUTE_ADMIN" || user.role === "MANAGER"
                    ? "info"
                    : user.role === "TEACHER"
                      ? "warning"
                      : "success"
                }
              />
              <div className="rounded-full bg-sand-100 px-4 py-2 text-sm font-medium text-ocean-600">{user.fullName}</div>
            </div>
          </div>
          <main className="space-y-6">{children}</main>
        </div>
      </div>
    </div>
  );
}
