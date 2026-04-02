import Link from "next/link";
import { Compass } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils/cn";

export default function NotFoundPage() {
  return (
    <main className="flex min-h-screen items-center justify-center px-6 py-16">
      <Card className="w-full max-w-lg">
        <CardContent className="flex flex-col items-center gap-4 px-8 py-12 text-center">
          <div className="rounded-full bg-secondary p-3 text-primary">
            <Compass className="size-6" />
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl font-semibold tracking-tight">Page not found</h1>
            <p className="text-sm text-muted-foreground">
              The requested page could not be found in this portal.
            </p>
          </div>
          <Link className={cn(buttonVariants())} href="/login">
            Go to login
          </Link>
        </CardContent>
      </Card>
    </main>
  );
}
