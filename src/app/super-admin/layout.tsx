import { AppShell } from "@/components/layout/app-shell";
import { ProtectedRoute } from "@/features/auth/components/auth-guard";

export default function SuperAdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <ProtectedRoute allowedRoles={["SUPER_ADMIN"]}>
      <AppShell role="SUPER_ADMIN">{children}</AppShell>
    </ProtectedRoute>
  );
}
