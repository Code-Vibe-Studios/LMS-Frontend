import { GraduationCap } from "lucide-react";

import { cn } from "@/lib/utils/cn";

export function AppLogo({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <div className="flex size-11 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-sm">
        <GraduationCap className="size-5" />
      </div>
      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.22em] text-primary">LMS Portal</p>
        <p className="text-xs text-muted-foreground">Administration</p>
      </div>
    </div>
  );
}
