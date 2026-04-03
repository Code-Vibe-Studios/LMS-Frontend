"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { GraduationCap, Layers3, MoreHorizontal, Users } from "lucide-react";

import { Button } from "@/components/ui/button";
import { APP_ROUTES } from "@/lib/constants/routes";
import { cn } from "@/lib/utils/cn";

const actionItems = [
  {
    label: "Manage Batch",
    icon: Layers3,
    hash: "",
  },
  {
    label: "Manage Teachers",
    icon: Users,
    hash: "#teachers",
  },
  {
    label: "Manage Students",
    icon: GraduationCap,
    hash: "#students",
  },
] as const;

export function BatchActionsDropdown({ batchId }: { batchId: number }) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) {
      return;
    }

    const handlePointerDown = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
    };
  }, [open]);

  return (
    <div className="relative flex justify-end" ref={containerRef}>
      <Button
        aria-expanded={open}
        aria-haspopup="menu"
        size="sm"
        type="button"
        variant="outline"
        onClick={() => setOpen((currentState) => !currentState)}
      >
        <MoreHorizontal className="size-4" />
        Actions
      </Button>

      <div
        className={cn(
          "absolute right-0 top-[calc(100%+0.6rem)] z-20 w-56 rounded-[24px] border border-ink-100 bg-white p-2 shadow-[0_20px_50px_rgba(15,23,42,0.14)] transition",
          open ? "pointer-events-auto translate-y-0 opacity-100" : "pointer-events-none -translate-y-2 opacity-0",
        )}
        role="menu"
      >
        {actionItems.map((item) => {
          const Icon = item.icon;

          return (
            <Link
              className="flex items-center gap-3 rounded-2xl px-3 py-3 text-sm font-medium text-ink-600 transition hover:bg-ocean-50 hover:text-ink-900"
              href={`${APP_ROUTES.instituteAdminBatches}/${batchId}${item.hash}`}
              key={item.label}
              role="menuitem"
              onClick={() => setOpen(false)}
            >
              <Icon className="size-4 text-ocean-600" />
              {item.label}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
