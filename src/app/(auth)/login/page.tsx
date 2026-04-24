import { LoginForm } from "@/components/auth/login-form";

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-10 sm:px-6">
      <div className="grid w-full max-w-6xl gap-6 lg:grid-cols-[1.1fr_420px]">
        <section className="surface-card flex flex-col justify-between rounded-[36px] border border-white/60 px-8 py-8 sm:px-10 sm:py-10">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-ocean-600">LMS Control Center</p>
            <h1 className="mt-4 max-w-2xl font-display text-5xl leading-tight text-ink-900">
              Secure learning operations for every institute.
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-8 text-ink-500">
              Access your role-specific workspace to manage institutes, courses, batches, content, live classes,
              assessments, and learner progress from one protected portal.
            </p>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <div className="rounded-[28px] bg-white/70 p-5">
              <p className="text-sm font-semibold text-ink-900">Administration</p>
              <p className="mt-2 text-sm leading-6 text-ink-500">Coordinate institutes, users, courses, batches, and reports.</p>
            </div>
            <div className="rounded-[28px] bg-white/70 p-5">
              <p className="text-sm font-semibold text-ink-900">Teaching</p>
              <p className="mt-2 text-sm leading-6 text-ink-500">Deliver content, host live classes, and evaluate assessments.</p>
            </div>
            <div className="rounded-[28px] bg-white/70 p-5">
              <p className="text-sm font-semibold text-ink-900">Learning</p>
              <p className="mt-2 text-sm leading-6 text-ink-500">Join classes, access course material, and view results securely.</p>
            </div>
          </div>
        </section>

        <div className="flex items-center justify-center">
          <LoginForm />
        </div>
      </div>
    </main>
  );
}
