import Link from "next/link";
import { Compass } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils/cn";

interface NotFoundStateProps {
  title: string;
  description: string;
  href: string;
  actionLabel: string;
}

export function NotFoundState({ title, description, href, actionLabel }: NotFoundStateProps) {
  return (
    <Card>
      <CardContent className="flex flex-col items-center gap-4 px-8 py-12 text-center">
        <div className="rounded-full bg-secondary p-3 text-primary">
          <Compass className="size-6" />
        </div>
        <div className="space-y-2">
          <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
          <p className="max-w-lg text-sm text-muted-foreground">{description}</p>
        </div>
        <Link className={cn(buttonVariants())} href={href}>
          {actionLabel}
        </Link>
      </CardContent>
    </Card>
  );
}
