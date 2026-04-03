import Link from "next/link";

import { APP_ROUTES } from "@/lib/constants/routes";

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center px-6">
      <div className="surface-card max-w-lg rounded-3xl border border-white/60 px-8 py-10">
        <p className="font-display text-3xl text-ink-900">Page not found</p>
        <p className="mt-3 text-sm leading-6 text-ink-500">
          The destination you asked for does not exist in this workspace.
        </p>
        <Link
          className="mt-6 inline-flex rounded-full bg-ink-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-ink-700"
          href={APP_ROUTES.home}
        >
          Return home
        </Link>
      </div>
    </main>
  );
}
