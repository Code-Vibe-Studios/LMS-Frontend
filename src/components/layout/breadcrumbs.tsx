"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { usePathname } from "next/navigation";

import { buildBreadcrumbs } from "@/lib/utils/navigation";

export function Breadcrumbs() {
  const pathname = usePathname();
  const breadcrumbs = buildBreadcrumbs(pathname);

  return (
    <div className="flex flex-wrap items-center gap-1 text-sm text-muted-foreground">
      <Link className="hover:text-foreground" href="/">
        Home
      </Link>
      {breadcrumbs.map((item, index) => {
        const isLast = index === breadcrumbs.length - 1;

        return (
          <div className="flex items-center gap-1" key={item.href}>
            <ChevronRight className="size-4" />
            {isLast ? (
              <span className="font-medium text-foreground">{item.label}</span>
            ) : (
              <Link className="hover:text-foreground" href={item.href}>
                {item.label}
              </Link>
            )}
          </div>
        );
      })}
    </div>
  );
}
