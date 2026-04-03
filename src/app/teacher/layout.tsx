import type { ReactNode } from "react";

import { RoleGate } from "@/components/auth/role-gate";
import { AppShell } from "@/components/layout/app-shell";

export default function TeacherLayout({ children }: { children: ReactNode }) {
  return (
    <RoleGate allowedRoles={["TEACHER"]}>
      <AppShell>{children}</AppShell>
    </RoleGate>
  );
}
