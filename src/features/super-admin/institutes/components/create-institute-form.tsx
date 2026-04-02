"use client";

import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { LoadingButton } from "@/components/shared/loading-button";
import { PageHeader } from "@/components/shared/page-header";
import { SelectField } from "@/components/shared/select-field";
import { TextField } from "@/components/shared/text-field";
import { TextareaField } from "@/components/shared/textarea-field";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { superAdminDashboardQueryKeys } from "@/features/super-admin/dashboard/api/dashboard.service";
import { useCreateInstituteMutation } from "@/features/super-admin/institutes/api/use-create-institute-mutation";
import { instituteQueryKeys } from "@/features/super-admin/institutes/api/institutes.service";
import {
  createInstituteSchema,
  type CreateInstituteSchemaValues,
} from "@/features/super-admin/institutes/schemas/create-institute-schema";
import { applyApiFieldErrors } from "@/lib/api/form-errors";
import { ApiClientError } from "@/lib/api/error";

export function CreateInstituteForm() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const createInstituteMutation = useCreateInstituteMutation();

  const form = useForm<CreateInstituteSchemaValues>({
    resolver: zodResolver(createInstituteSchema),
    defaultValues: {
      name: "",
      code: "",
      email: "",
      phone: "",
      address: "",
      status: "ACTIVE",
    },
  });

  const onSubmit = async (values: CreateInstituteSchemaValues) => {
    try {
      await createInstituteMutation.mutateAsync(values);

      await Promise.all([
        queryClient.invalidateQueries({ queryKey: instituteQueryKeys.all }),
        queryClient.invalidateQueries({ queryKey: superAdminDashboardQueryKeys.summary }),
      ]);

      toast.success("Institute created successfully.");
      router.push("/super-admin/institutes");
    } catch (error) {
      const hasFieldErrors = applyApiFieldErrors(error, form.setError);

      if (!hasFieldErrors) {
        toast.error(error instanceof ApiClientError ? error.message : "Unable to create institute.");
      }
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Create Institute"
        description="Register a new institute and define its initial access status."
        actions={
          <Button asChild variant="outline">
            <Link href="/super-admin/institutes">Back to institutes</Link>
          </Button>
        }
      />

      <Card className="bg-white/90">
        <CardHeader>
          <CardTitle>Institute details</CardTitle>
          <CardDescription>All fields below map directly to the backend institute creation contract.</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-6" noValidate onSubmit={form.handleSubmit(onSubmit)}>
            <div className="grid gap-5 md:grid-cols-2">
              <TextField
                id="name"
                label="Institute name"
                placeholder="ABC Institute"
                required
                {...form.register("name")}
                error={form.formState.errors.name?.message}
              />
              <TextField
                id="code"
                label="Institute code"
                placeholder="ABC001"
                required
                {...form.register("code")}
                error={form.formState.errors.code?.message}
              />
              <TextField
                id="email"
                label="Institute email"
                placeholder="contact@abc.com"
                required
                type="email"
                {...form.register("email")}
                error={form.formState.errors.email?.message}
              />
              <TextField
                id="phone"
                label="Phone"
                placeholder="9876543210"
                required
                {...form.register("phone")}
                error={form.formState.errors.phone?.message}
              />
              <div className="md:col-span-2">
                <TextareaField
                  id="address"
                  label="Address"
                  placeholder="Hyderabad"
                  required
                  rows={4}
                  {...form.register("address")}
                  error={form.formState.errors.address?.message}
                />
              </div>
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
                <Link href="/super-admin/institutes">Cancel</Link>
              </Button>
              <LoadingButton
                isLoading={createInstituteMutation.isPending}
                loadingLabel="Creating institute..."
                type="submit"
              >
                Create institute
              </LoadingButton>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
