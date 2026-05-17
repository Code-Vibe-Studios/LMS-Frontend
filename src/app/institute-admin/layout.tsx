import type { ReactNode } from "react";

import { RoleGate } from "@/components/auth/role-gate";
import { AppShell } from "@/components/layout/app-shell";
import { INSTITUTE_OPERATION_ROLES } from "@/lib/auth/permissions";

export default function InstituteAdminLayout({ children }: { children: ReactNode }) {
  return (
    <RoleGate allowedRoles={INSTITUTE_OPERATION_ROLES}>
      <AppShell>{children}</AppShell>
    </RoleGate>
  );
}
