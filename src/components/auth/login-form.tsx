"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { startTransition, useEffect } from "react";
import { useForm } from "react-hook-form";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { FormField } from "@/components/forms/form-field";
import { InlineError } from "@/components/ui/inline-error";
import { Input } from "@/components/ui/input";
import { getApiErrorMessage } from "@/lib/api/client";
import { getDefaultRouteForRole, getSafePostLoginRoute } from "@/lib/constants/routes";
import { loginFormSchema } from "@/features/auth/schema";
import { useLoginMutation } from "@/hooks/use-auth";
import { useAuthStore } from "@/store/auth-store";

type LoginFormValues = z.infer<typeof loginFormSchema>;

export function LoginForm() {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const hasHydrated = useAuthStore((state) => state.hasHydrated);
  const isRestoringSession = useAuthStore((state) => state.isRestoringSession);
  const setSession = useAuthStore((state) => state.setSession);
  const user = useAuthStore((state) => state.user);
  const loginMutation = useLoginMutation();
  const reason = searchParams.get("reason");
  const redirect = searchParams.get("redirect");

  useEffect(() => {
    if (!hasHydrated || isRestoringSession || !user) {
      return;
    }

    const nextRoute = getDefaultRouteForRole(user.role);

    if (pathname !== nextRoute) {
      router.replace(nextRoute);
    }
  }, [hasHydrated, isRestoringSession, pathname, router, user]);

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginFormSchema),
    mode: "onChange",
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      const response = await loginMutation.mutateAsync(values);
      const redirectPath = getSafePostLoginRoute(response.user.role, redirect);

      setSession(response.accessToken, response.user, response.tokenType);
      toast.success("Welcome back.");

      startTransition(() => {
        router.replace(redirectPath);
        router.refresh();
      });
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Unable to sign in."));
    }
  });

  return (
    <Card className="w-full max-w-md rounded-[32px] border border-white/70 px-6 py-7 sm:px-8">
      <p className="text-xs font-semibold uppercase tracking-[0.24em] text-ocean-600">Secure Access</p>
      <h1 className="mt-3 font-display text-4xl text-ink-900">Sign in to the LMS</h1>
      <p className="mt-3 text-sm leading-6 text-ink-500">
        Use your backend-issued credentials to enter the right workspace for your role.
      </p>

      {reason === "expired" ? (
        <div className="mt-5">
          <InlineError message="Your session expired or access was denied. Please sign in again." />
        </div>
      ) : null}

      <form className="mt-6 space-y-5" onSubmit={onSubmit}>
        <FormField label="Email" required error={form.formState.errors.email?.message}>
          <Input autoComplete="email" placeholder="name@institute.edu" {...form.register("email")} />
        </FormField>

        <FormField label="Password" required error={form.formState.errors.password?.message}>
          <Input autoComplete="current-password" placeholder="Enter your password" type="password" {...form.register("password")} />
        </FormField>

        <Button
          className="w-full"
          isLoading={loginMutation.isPending}
          disabled={!form.formState.isValid}
          size="lg"
          type="submit"
        >
          Enter workspace
        </Button>
      </form>
    </Card>
  );
}
