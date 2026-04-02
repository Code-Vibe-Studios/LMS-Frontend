"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowRight } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { AppLogo } from "@/components/shared/app-logo";
import { LoadingButton } from "@/components/shared/loading-button";
import { TextField } from "@/components/shared/text-field";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { authQueryKeys } from "@/features/auth/api/auth.service";
import { useAuthLoginMutation } from "@/features/auth/api/use-auth-login-mutation";
import { loginSchema, type LoginSchemaValues } from "@/features/auth/schemas/login-schema";
import { applyApiFieldErrors } from "@/lib/api/form-errors";
import { ApiClientError } from "@/lib/api/error";
import { resolvePostLoginPath } from "@/lib/utils/navigation";
import { useAuthStore } from "@/store/auth-store";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const login = useAuthStore((state) => state.login);
  const loginMutation = useAuthLoginMutation();

  const form = useForm<LoginSchemaValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (values: LoginSchemaValues) => {
    try {
      const session = await loginMutation.mutateAsync(values);
      const nextPath = searchParams.get("next");

      login(session);
      queryClient.setQueryData(authQueryKeys.me, session.user);
      toast.success("Signed in successfully.");
      router.replace(resolvePostLoginPath(session.user.role, nextPath));
    } catch (error) {
      const hasFieldErrors = applyApiFieldErrors(error, form.setError);

      if (!hasFieldErrors) {
        toast.error(error instanceof ApiClientError ? error.message : "Unable to sign in right now.");
      }
    }
  };

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-lg items-center px-4 py-10">
      <Card className="w-full rounded-[28px] border-border/70 bg-white/92 shadow-xl shadow-slate-200/50">
        <CardHeader className="space-y-5 pb-2">
          <AppLogo />
          <div className="space-y-2">
            <CardTitle className="text-3xl">Sign in</CardTitle>
            <CardDescription className="max-w-md text-sm leading-6">
              Access to this portal is managed by the backend system. Use your assigned organizational
              credentials to continue.
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <form className="space-y-5" noValidate onSubmit={form.handleSubmit(onSubmit)}>
            <TextField
              autoComplete="email"
              id="email"
              label="Email"
              placeholder="name@company.com"
              required
              {...form.register("email")}
              error={form.formState.errors.email?.message}
            />

            <TextField
              autoComplete="current-password"
              id="password"
              label="Password"
              placeholder="Enter your password"
              required
              type="password"
              {...form.register("password")}
              error={form.formState.errors.password?.message}
            />

            <LoadingButton
              className="mt-2"
              fullWidth
              isLoading={loginMutation.isPending}
              loadingLabel="Signing in..."
              size="lg"
              type="submit"
            >
              Continue
              <ArrowRight className="size-4" />
            </LoadingButton>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
