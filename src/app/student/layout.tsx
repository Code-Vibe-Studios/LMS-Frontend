import type { ReactNode } from "react";

import { RoleGate } from "@/components/auth/role-gate";
import { AppShell } from "@/components/layout/app-shell";

export default function StudentLayout({ children }: { children: ReactNode }) {
  return (
    <RoleGate allowedRoles={["STUDENT"]}>
      <AppShell>{children}</AppShell>
    </RoleGate>
  );
}
