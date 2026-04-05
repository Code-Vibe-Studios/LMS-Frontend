"use client";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function StudentWorkspaceError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="px-1">
      <Card className="max-w-3xl space-y-4">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-danger-500">Student workspace error</p>
        <h1 className="font-display text-4xl text-ink-900">We couldn't finish loading this learning view</h1>
        <p className="text-sm leading-7 text-ink-500">{error.message}</p>
        <Button type="button" onClick={reset}>
          Try again
        </Button>
      </Card>
    </main>
  );
}
