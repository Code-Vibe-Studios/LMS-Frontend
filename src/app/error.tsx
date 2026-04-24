"use client";

export default function RootError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="flex min-h-screen items-center justify-center px-6">
      <div className="surface-card max-w-lg rounded-3xl border border-white/60 px-8 py-10">
        <p className="font-display text-2xl text-ink-900">We couldn't load this workspace.</p>
        <p className="mt-3 text-sm leading-6 text-ink-500">
          Please try again. If the problem continues, contact your administrator.
        </p>
        <button
          className="mt-6 rounded-full bg-ink-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-ink-700"
          onClick={reset}
          type="button"
        >
          Try again
        </button>
      </div>
    </main>
  );
}
