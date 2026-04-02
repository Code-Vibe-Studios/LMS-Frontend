"use client";

import { Menu } from "lucide-react";

import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { Button } from "@/components/ui/button";
import { getInitials } from "@/lib/utils/format";
import { useCurrentUser } from "@/hooks/use-auth";

interface TopbarProps {
  title: string;
  onOpenSidebar: () => void;
}

export function Topbar({ title, onOpenSidebar }: TopbarProps) {
  const user = useCurrentUser();

  return (
    <header className="sticky top-0 z-20 mb-5 flex items-center justify-between rounded-[24px] border border-border/70 bg-white/84 px-4 py-4 shadow-sm shadow-slate-200/40 backdrop-blur md:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <Button className="md:hidden" onClick={onOpenSidebar} size="icon" variant="outline">
          <Menu className="size-5" />
        </Button>
        <div className="min-w-0 space-y-1">
          <p className="text-lg font-semibold tracking-tight">{title}</p>
          <Breadcrumbs />
        </div>
      </div>
      <div className="hidden items-center gap-3 rounded-2xl border border-border/70 bg-secondary/45 px-4 py-2 sm:flex">
        <div className="flex size-10 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
          {getInitials(user?.firstName, user?.lastName)}
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-medium">
            {user ? `${user.firstName} ${user.lastName}` : "Portal User"}
          </p>
          <p className="truncate text-xs text-muted-foreground">{user?.email ?? "No email available"}</p>
        </div>
      </div>
    </header>
  );
}
