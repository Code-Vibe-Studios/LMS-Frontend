import type { ReactNode } from "react";

import { AppShell } from "@/components/layout/app-shell";
import { TeacherRouteGuard } from "@/lib/guards/role-route";

export default function TeacherLayout({ children }: { children: ReactNode }) {
  return (
    <TeacherRouteGuard>
      <AppShell>{children}</AppShell>
    </TeacherRouteGuard>
  );
}
