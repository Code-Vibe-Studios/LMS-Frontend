import { AppShell } from "@/components/layout/app-shell";
import { ProtectedRoute } from "@/features/auth/components/auth-guard";

export default function InstituteAdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <ProtectedRoute allowedRoles={["INSTITUTE_ADMIN"]}>
      <AppShell role="INSTITUTE_ADMIN">{children}</AppShell>
    </ProtectedRoute>
  );
}
