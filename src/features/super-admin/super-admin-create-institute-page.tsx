"use client";

import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { FormField } from "@/components/forms/form-field";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/ui/page-header";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  createInstituteSchema,
  type CreateInstituteValues,
} from "@/features/super-admin/schemas/super-admin-schemas";
import { useCreateInstituteMutation } from "@/features/super-admin/hooks/use-super-admin";
import { getApiErrorMessage } from "@/lib/api/client";
import { APP_ROUTES } from "@/lib/constants/routes";

export function SuperAdminCreateInstitutePage() {
  const router = useRouter();
  const createInstituteMutation = useCreateInstituteMutation();

  const form = useForm<CreateInstituteValues>({
    resolver: zodResolver(createInstituteSchema),
    mode: "onChange",
    defaultValues: {
      name: "",
      code: "",
      email: "",
      phone: "",
      address: "",
      status: "ACTIVE",
    },
  });

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      await createInstituteMutation.mutateAsync(values);
      toast.success("Institute created successfully.");
      router.push(APP_ROUTES.superAdminInstitutes);
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Unable to create institute."));
    }
  });

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Super Admin"
        title="Create institute"
        description="Register a new institute and define its initial operational status."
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
            <FormField label="Institute name" required error={form.formState.errors.name?.message}>
              <Input placeholder="Northstar Learning Institute" {...form.register("name")} />
            </FormField>
            <FormField label="Institute code" required error={form.formState.errors.code?.message}>
              <Input placeholder="NSL001" {...form.register("code")} />
            </FormField>
            <FormField label="Institute email" required error={form.formState.errors.email?.message}>
              <Input placeholder="contact@northstar.edu" type="email" {...form.register("email")} />
            </FormField>
            <FormField label="Phone" required error={form.formState.errors.phone?.message}>
              <Input placeholder="9876543210" {...form.register("phone")} />
            </FormField>
            <div className="md:col-span-2">
              <FormField label="Address" required error={form.formState.errors.address?.message}>
                <Textarea placeholder="Hyderabad" rows={4} {...form.register("address")} />
              </FormField>
            </div>
            <FormField label="Status" required error={form.formState.errors.status?.message}>
              <Select {...form.register("status")}>
                <option value="ACTIVE">ACTIVE</option>
                <option value="INACTIVE">INACTIVE</option>
              </Select>
            </FormField>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
            <Button type="button" variant="outline" onClick={() => router.push(APP_ROUTES.superAdminInstitutes)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={createInstituteMutation.isPending} disabled={!form.formState.isValid}>
              Create institute
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
