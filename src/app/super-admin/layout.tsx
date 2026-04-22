import type { ReactNode } from "react";

import { RoleGate } from "@/components/auth/role-gate";
import { AppShell } from "@/components/layout/app-shell";

export default function SuperAdminLayout({ children }: { children: ReactNode }) {
  return (
    <RoleGate allowedRoles={["SUPER_ADMIN"]}>
      <AppShell>{children}</AppShell>
    </RoleGate>
  );
}
