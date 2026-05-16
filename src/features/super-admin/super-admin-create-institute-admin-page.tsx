"use client";

import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { FormField } from "@/components/forms/form-field";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { InlineError } from "@/components/ui/inline-error";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/ui/page-header";
import { Select } from "@/components/ui/select";
import {
  createInstituteAdminSchema,
  type CreateInstituteAdminInput,
  type CreateInstituteAdminValues,
} from "@/features/super-admin/schemas/super-admin-schemas";
import {
  useCreateInstituteAdminMutation,
  useInstituteOptionsQuery,
} from "@/features/super-admin/hooks/use-super-admin";
import { getApiErrorMessage } from "@/lib/api/client";
import { showEmailAwareSuccessToast } from "@/lib/api/email-notifications";
import { APP_ROUTES } from "@/lib/constants/routes";

export function SuperAdminCreateInstituteAdminPage() {
  const router = useRouter();
  const createInstituteAdminMutation = useCreateInstituteAdminMutation();
  const instituteOptionsQuery = useInstituteOptionsQuery();

  const form = useForm<CreateInstituteAdminInput, undefined, CreateInstituteAdminValues>({
    resolver: zodResolver(createInstituteAdminSchema),
    mode: "onChange",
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

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      const { confirmPassword, ...payload } = values;
      void confirmPassword;

      const admin = await createInstituteAdminMutation.mutateAsync(payload);
      showEmailAwareSuccessToast(admin, {
        success: "Institute admin created successfully.",
        emailSuccess: "Institute admin created successfully. Login details have been sent to the admin by email.",
        emailFailure: "Institute admin created successfully, but email notification could not be sent.",
      });
      router.push(APP_ROUTES.superAdminDashboard);
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Unable to create institute admin."));
    }
  });

  const instituteOptions = instituteOptionsQuery.data ?? [];

  if (instituteOptionsQuery.isLoading) {
    return (
      <div className="space-y-6">
        <PageHeader
          eyebrow="Super Admin"
          title="Create institute admin"
          description="Loading institutes so the administrator can be assigned correctly."
        />
        <Card className="bg-white/90">
          <p className="text-sm text-ink-500">Fetching available institutes...</p>
        </Card>
      </div>
    );
  }

  if (instituteOptionsQuery.isError) {
    return <InlineError message="Unable to load institutes for admin assignment right now." />;
  }

  if (!instituteOptionsQuery.isLoading && instituteOptions.length === 0) {
    return (
      <div className="space-y-6">
        <PageHeader
          eyebrow="Super Admin"
          title="Create institute admin"
          description="An institute must exist before you can provision its administrator."
        />
        <EmptyState
          title="No institutes available"
          description="Create an institute first, then return here to provision its admin account."
        />
        <div>
          <Link
            className="inline-flex h-11 items-center justify-center rounded-full bg-ink-900 px-5 text-sm font-semibold text-white transition hover:bg-ink-700"
            href={APP_ROUTES.superAdminInstituteCreate}
          >
            Create institute
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Super Admin"
        title="Create institute admin"
        description="Provision a role-scoped administrator and assign them to an institute."
        action={
          <Link
            className="inline-flex h-11 items-center justify-center rounded-full border border-ink-200 bg-white px-5 text-sm font-semibold text-ink-700 transition hover:border-ocean-200 hover:text-ocean-600"
            href={APP_ROUTES.superAdminInstitutes}
          >
            Back to institutes
          </Link>
        }
      />

      <Card className="bg-white/90">
        <form className="space-y-5" onSubmit={onSubmit}>
          <div className="grid gap-5 md:grid-cols-2">
            <FormField label="First name" required error={form.formState.errors.firstName?.message}>
              <Input placeholder="Priya" {...form.register("firstName")} />
            </FormField>
            <FormField label="Last name" required error={form.formState.errors.lastName?.message}>
              <Input placeholder="Singh" {...form.register("lastName")} />
            </FormField>
            <FormField label="Email" required error={form.formState.errors.email?.message}>
              <Input placeholder="admin@northstar.edu" type="email" {...form.register("email")} />
            </FormField>
            <FormField label="Phone" required error={form.formState.errors.phone?.message}>
              <Input placeholder="9999999999" {...form.register("phone")} />
            </FormField>
            <FormField
              label="Password"
              required
              description="Login details will be emailed to the admin after account creation."
              error={form.formState.errors.password?.message}
            >
              <Input placeholder="Create a secure password" type="password" {...form.register("password")} />
            </FormField>
            <FormField label="Confirm password" required error={form.formState.errors.confirmPassword?.message}>
              <Input placeholder="Re-enter password" type="password" {...form.register("confirmPassword")} />
            </FormField>
            <FormField label="Institute" required error={form.formState.errors.instituteId?.message}>
              <Select {...form.register("instituteId")}>
                <option value="">Select institute</option>
                {instituteOptions.map((institute) => (
                  <option key={institute.id} value={institute.id}>
                    {institute.name} ({institute.code}){institute.status === "INACTIVE" ? " - INACTIVE" : ""}
                  </option>
                ))}
              </Select>
            </FormField>
            <FormField label="Status" required error={form.formState.errors.status?.message}>
              <Select {...form.register("status")}>
                <option value="ACTIVE">ACTIVE</option>
                <option value="INACTIVE">INACTIVE</option>
              </Select>
            </FormField>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
            <Button type="button" variant="outline" onClick={() => router.push(APP_ROUTES.superAdminDashboard)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={createInstituteAdminMutation.isPending} disabled={!form.formState.isValid}>
              Create institute admin
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
