"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { BookCopy, Building2, ClipboardCheck, FolderKanban, GraduationCap, LogOut, PlaySquare, School, ShieldPlus, User, Users, Video } from "lucide-react";

import { Button } from "@/components/ui/button";
import { SIDEBAR_NAV_ITEMS, APP_ROUTES } from "@/lib/constants/routes";
import { cn } from "@/lib/utils/cn";
import { useAuthStore } from "@/store/auth-store";
import type { UserRole } from "@/types/auth";

const navIcons = {
  Dashboard: School,
  Institutes: Building2,
  "Create Institute Admin": ShieldPlus,
  Teachers: Users,
  Students: GraduationCap,
  Courses: BookCopy,
  Assessments: ClipboardCheck,
  Content: FolderKanban,
  "Live Classes": Video,
  Recordings: Video,
  "My Courses": PlaySquare,
  Batches: School,
  "My Dashboard": School,
  Profile: User,
};

export function Sidebar({ role }: { role: UserRole }) {
  const pathname = usePathname();
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const clearSession = useAuthStore((state) => state.clearSession);
  const navItems = SIDEBAR_NAV_ITEMS.filter((item) => item.roles.includes(role));

  return (
    <aside className="surface-card w-full rounded-[32px] border border-white/60 px-5 py-6 lg:sticky lg:top-6 lg:w-72 lg:self-start">
      <div className="rounded-[28px] bg-ink-900 px-5 py-6 text-white">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-white/60">LMS Control Center</p>
        <h2 className="mt-3 font-display text-3xl leading-tight">
          {role === "SUPER_ADMIN" ? "Platform Control Center" : "Institute Control Center"}
        </h2>
        <p className="mt-3 text-sm leading-6 text-white/70">
          {role === "SUPER_ADMIN"
            ? "Oversee platform operations and move across admin workspaces with full access."
            : role === "INSTITUTE_ADMIN" || role === "MANAGER"
            ? "Manage teaching operations, cohorts, content, and live delivery from one place."
            : role === "TEACHER"
              ? "Host live classes and publish protected learning content for your assigned batches."
              : "Open assigned content, live sessions, and recordings through secure role-scoped access."}
        </p>
      </div>

      <nav className="mt-6 space-y-2">
        {navItems.map((item) => {
          const matchPrefixes = Array.isArray(item.matchStartsWith)
            ? item.matchStartsWith
            : item.matchStartsWith
              ? [item.matchStartsWith]
              : [item.href];
          const isActive = matchPrefixes.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
          const Icon = navIcons[item.label as keyof typeof navIcons] ?? School;

          return (
            <Link
              className={cn(
                "flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition",
                isActive
                  ? "bg-ocean-100 text-ocean-600"
                  : "text-ink-500 hover:bg-white/70 hover:text-ink-900",
              )}
              href={item.href}
              key={item.href}
            >
              <Icon className="size-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-8 rounded-[24px] border border-ink-100 bg-white/70 px-4 py-4">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-ink-400">Signed in</p>
        <p className="mt-2 text-sm font-semibold text-ink-900">{user?.fullName}</p>
        <p className="mt-1 text-xs text-ink-400">{user?.email}</p>
        <Button
          className="mt-4 w-full"
          size="sm"
          variant="outline"
          onClick={() => {
            clearSession();
            router.replace(APP_ROUTES.login);
          }}
          type="button"
        >
          <LogOut className="size-4" />
          Sign out
        </Button>
      </div>
    </aside>
  );
}
