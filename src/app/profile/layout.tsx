import type { ReactNode } from "react";

import { RoleGate } from "@/components/auth/role-gate";
import { AppShell } from "@/components/layout/app-shell";

export default function ProfileLayout({ children }: { children: ReactNode }) {
  return (
    <RoleGate allowedRoles={["SUPER_ADMIN", "INSTITUTE_ADMIN", "MANAGER", "TEACHER", "STUDENT"]}>
      <AppShell>{children}</AppShell>
    </RoleGate>
  );
}
