"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Building2, LayoutDashboard, LogOut, Menu, Plus, UserCog, UserRound } from "lucide-react";
import { toast } from "sonner";

import { AppLogo } from "@/components/shared/app-logo";
import { Button } from "@/components/ui/button";
import { ROLE_HOME_PATHS } from "@/lib/constants/auth";
import { cn } from "@/lib/utils/cn";
import { getInitials } from "@/lib/utils/format";
import { getPageTitle } from "@/lib/utils/navigation";
import { useCurrentUser } from "@/hooks/use-auth";
import { useAuthStore } from "@/store/auth-store";
import type { UserRole } from "@/types/common";

import { SidebarNav, type SidebarNavItem } from "./sidebar-nav";
import { Topbar } from "./topbar";

interface AppShellProps {
  role: Extract<UserRole, "SUPER_ADMIN" | "INSTITUTE_ADMIN">;
  children: React.ReactNode;
}

const navigationByRole: Record<Extract<UserRole, "SUPER_ADMIN" | "INSTITUTE_ADMIN">, SidebarNavItem[]> = {
  SUPER_ADMIN: [
    {
      title: "Dashboard",
      href: "/super-admin/dashboard",
      icon: LayoutDashboard,
    },
    {
      title: "Institutes",
      href: "/super-admin/institutes",
      icon: Building2,
    },
    {
      title: "Create Institute",
      href: "/super-admin/institutes/create",
      icon: Plus,
    },
    {
      title: "Create Institute Admin",
      href: "/super-admin/institute-admins/create",
      icon: UserCog,
    },
  ],
  INSTITUTE_ADMIN: [
    {
      title: "Dashboard",
      href: "/institute-admin/dashboard",
      icon: LayoutDashboard,
    },
    {
      title: "Profile",
      href: "/institute-admin/profile",
      icon: UserRound,
    },
  ],
};

export function AppShell({ role, children }: AppShellProps) {
  const user = useCurrentUser();
  const logout = useAuthStore((state) => state.logout);
  const pathname = usePathname();
  const router = useRouter();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const navItems = useMemo(() => navigationByRole[role], [role]);
  const title = getPageTitle(pathname);

  const handleLogout = () => {
    logout();
    toast.success("You have been signed out.");
    router.replace("/login");
  };

  return (
    <div className="min-h-screen">
      <div className="mx-auto flex min-h-screen max-w-[1600px] gap-6 px-4 py-4 md:px-6">
        <div
          className={cn(
            "fixed inset-0 z-40 bg-slate-950/35 backdrop-blur-sm transition md:hidden",
            isSidebarOpen ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0",
          )}
          onClick={() => setIsSidebarOpen(false)}
        />

        <aside
          className={cn(
            "fixed inset-y-4 left-4 z-50 flex w-[280px] flex-col rounded-[28px] border border-border/70 bg-white/92 p-5 shadow-xl shadow-slate-200/70 backdrop-blur md:sticky md:top-4 md:z-10 md:h-[calc(100vh-2rem)] md:translate-x-0",
            isSidebarOpen ? "translate-x-0" : "-translate-x-[120%]",
          )}
        >
          <div className="flex items-center justify-between gap-3">
            <Link href={ROLE_HOME_PATHS[role]}>
              <AppLogo />
            </Link>
            <Button className="md:hidden" onClick={() => setIsSidebarOpen(false)} size="icon" variant="ghost">
              <Menu className="size-5" />
            </Button>
          </div>

          <div className="mt-8 space-y-8">
            <div className="rounded-2xl border border-border/70 bg-secondary/45 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                Signed in as
              </p>
              <p className="mt-2 text-base font-semibold">{role === "SUPER_ADMIN" ? "Super Admin" : "Institute Admin"}</p>
              <p className="mt-1 text-sm text-muted-foreground">{user?.email ?? "No active session"}</p>
            </div>
            <SidebarNav items={navItems} onNavigate={() => setIsSidebarOpen(false)} />
          </div>

          <div className="mt-auto rounded-2xl border border-border/70 bg-muted/45 p-4">
            <div className="flex items-center gap-3">
              <div className="flex size-11 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
                {getInitials(user?.firstName, user?.lastName)}
              </div>
              <div className="min-w-0">
                <p className="truncate font-semibold">
                  {user ? `${user.firstName} ${user.lastName}` : "Portal User"}
                </p>
                <p className="truncate text-sm text-muted-foreground">{user?.email ?? "No email available"}</p>
              </div>
            </div>
            <Button className="mt-4" fullWidth onClick={handleLogout} variant="outline">
              <LogOut className="size-4" />
              Logout
            </Button>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <Topbar onOpenSidebar={() => setIsSidebarOpen(true)} title={title} />
          <main className="flex-1 pb-8">{children}</main>
        </div>
      </div>
    </div>
  );
}
