"use client";

import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { LoadingButton } from "@/components/shared/loading-button";
import { LoadingState } from "@/components/shared/loading-state";
import { PageHeader } from "@/components/shared/page-header";
import { SelectField } from "@/components/shared/select-field";
import { TextField } from "@/components/shared/text-field";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { superAdminDashboardQueryKeys } from "@/features/super-admin/dashboard/api/dashboard.service";
import { useCreateInstituteAdminMutation } from "@/features/super-admin/institute-admins/api/use-create-institute-admin-mutation";
import {
  createInstituteAdminSchema,
  type CreateInstituteAdminSchemaInput,
  type CreateInstituteAdminSchemaValues,
} from "@/features/super-admin/institute-admins/schemas/create-institute-admin-schema";
import { useInstituteOptionsQuery } from "@/features/super-admin/institutes/api/use-institute-options-query";
import { applyApiFieldErrors } from "@/lib/api/form-errors";
import { ApiClientError } from "@/lib/api/error";

export function CreateInstituteAdminForm() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const createInstituteAdminMutation = useCreateInstituteAdminMutation();
  const instituteOptionsQuery = useInstituteOptionsQuery();

  const form = useForm<CreateInstituteAdminSchemaInput, unknown, CreateInstituteAdminSchemaValues>({
    resolver: zodResolver(createInstituteAdminSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      password: "",
      confirmPassword: "",
      instituteId: "",
      status: "ACTIVE",
    },
  });

  const onSubmit = async (values: CreateInstituteAdminSchemaValues) => {
    try {
      const { confirmPassword, ...payload } = values;
      void confirmPassword;

      await createInstituteAdminMutation.mutateAsync(payload);
      await queryClient.invalidateQueries({ queryKey: superAdminDashboardQueryKeys.summary });

      toast.success("Institute admin created successfully.");
      router.push("/super-admin/dashboard");
    } catch (error) {
      const hasFieldErrors = applyApiFieldErrors(error, form.setError);

      if (!hasFieldErrors) {
        toast.error(error instanceof ApiClientError ? error.message : "Unable to create institute admin.");
      }
    }
  };

  const instituteOptions = instituteOptionsQuery.data ?? [];

  if (instituteOptionsQuery.isLoading) {
    return <LoadingState title="Loading institutes" description="Fetching institutes for admin assignment." />;
  }

  if (instituteOptionsQuery.isError) {
    return (
      <ErrorState
        description="We could not load the institute list for admin creation."
        onAction={() => instituteOptionsQuery.refetch()}
      />
    );
  }

  if (!instituteOptions.length) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Create Institute Admin"
          description="An institute must exist before an institute admin can be provisioned."
        />
        <EmptyState
          actionLabel="Create institute"
          description="No institutes are available yet. Create an institute first, then return to provision its admin."
          onAction={() => router.push("/super-admin/institutes/create")}
          title="No institutes available"
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Create Institute Admin"
        description="Provision a role-scoped administrator and assign them to an institute."
        actions={
          <Button asChild variant="outline">
            <Link href="/super-admin/institutes">Back to institutes</Link>
          </Button>
        }
      />

      <Card className="bg-white/90">
        <CardHeader>
          <CardTitle>Administrator details</CardTitle>
          <CardDescription>Create a secure login for an institute-level administrator.</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-6" noValidate onSubmit={form.handleSubmit(onSubmit)}>
            <div className="grid gap-5 md:grid-cols-2">
              <TextField
                id="firstName"
                label="First name"
                placeholder="John"
                required
                {...form.register("firstName")}
                error={form.formState.errors.firstName?.message}
              />
              <TextField
                id="lastName"
                label="Last name"
                placeholder="Doe"
                required
                {...form.register("lastName")}
                error={form.formState.errors.lastName?.message}
              />
              <TextField
                id="email"
                label="Email"
                placeholder="john@abc.com"
                required
                type="email"
                {...form.register("email")}
                error={form.formState.errors.email?.message}
              />
              <TextField
                id="phone"
                label="Phone"
                placeholder="9999999999"
                required
                {...form.register("phone")}
                error={form.formState.errors.phone?.message}
              />
              <TextField
                id="password"
                label="Password"
                placeholder="Admin@123"
                required
                type="password"
                {...form.register("password")}
                error={form.formState.errors.password?.message}
              />
              <TextField
                id="confirmPassword"
                label="Confirm password"
                placeholder="Re-enter password"
                required
                type="password"
                {...form.register("confirmPassword")}
                error={form.formState.errors.confirmPassword?.message}
              />
              <SelectField
                id="instituteId"
                label="Institute"
                required
                {...form.register("instituteId")}
                error={form.formState.errors.instituteId?.message}
              >
                <option value="">Select institute</option>
                {instituteOptions.map((institute) => (
                  <option key={institute.id} value={institute.id}>
                    {institute.name} ({institute.code}){institute.status === "INACTIVE" ? " - INACTIVE" : ""}
                  </option>
                ))}
              </SelectField>
              <SelectField
                id="status"
                label="Status"
                required
                {...form.register("status")}
                error={form.formState.errors.status?.message}
              >
                <option value="ACTIVE">ACTIVE</option>
                <option value="INACTIVE">INACTIVE</option>
              </SelectField>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
              <Button asChild variant="outline">
                <Link href="/super-admin/dashboard">Cancel</Link>
              </Button>
              <LoadingButton
                isLoading={createInstituteAdminMutation.isPending}
                loadingLabel="Creating admin..."
                type="submit"
              >
                Create institute admin
              </LoadingButton>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
