import type { ReactNode } from "react";

import { AppShell } from "@/components/layout/app-shell";
import { StudentRouteGuard } from "@/lib/guards/role-route";

export default function StudentLayout({ children }: { children: ReactNode }) {
  return (
    <StudentRouteGuard>
      <AppShell>{children}</AppShell>
    </StudentRouteGuard>
  );
}
