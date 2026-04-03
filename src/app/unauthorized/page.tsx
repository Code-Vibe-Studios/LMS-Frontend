import Link from "next/link";

import { Card } from "@/components/ui/card";
import { APP_ROUTES } from "@/lib/constants/routes";

export default function UnauthorizedPage() {
  return (
    <main className="flex min-h-screen items-center justify-center px-6">
      <Card className="max-w-xl rounded-[32px] px-8 py-8">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-danger-500">Access blocked</p>
        <h1 className="mt-3 font-display text-4xl text-ink-900">You do not have access to that workspace</h1>
        <p className="mt-3 text-sm leading-7 text-ink-500">
          Try signing in with an account that has the required role, or head back to the main login screen.
        </p>
        <Link
          className="mt-6 inline-flex rounded-full bg-ink-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-ink-700"
          href={APP_ROUTES.login}
        >
          Return to sign in
        </Link>
      </Card>
    </main>
  );
}
