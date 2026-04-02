"use client";

import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { ErrorState } from "@/components/shared/error-state";
import { LoadingButton } from "@/components/shared/loading-button";
import { LoadingState } from "@/components/shared/loading-state";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { TextField } from "@/components/shared/text-field";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { authQueryKeys } from "@/features/auth/api/auth.service";
import { instituteAdminDashboardQueryKeys } from "@/features/institute-admin/dashboard/api/dashboard.service";
import { useInstituteAdminProfileQuery } from "@/features/institute-admin/profile/api/use-institute-admin-profile-query";
import {
  instituteAdminProfileQueryKeys,
} from "@/features/institute-admin/profile/api/profile.service";
import { useUpdateInstituteAdminProfileMutation } from "@/features/institute-admin/profile/api/use-update-institute-admin-profile-mutation";
import {
  instituteAdminProfileSchema,
  type InstituteAdminProfileSchemaValues,
} from "@/features/institute-admin/profile/schemas/profile-schema";
import { applyApiFieldErrors } from "@/lib/api/form-errors";
import { ApiClientError } from "@/lib/api/error";
import { useAuthStore } from "@/store/auth-store";

export function InstituteAdminProfileOverview() {
  const queryClient = useQueryClient();
  const setUser = useAuthStore((state) => state.setUser);
  const profileQuery = useInstituteAdminProfileQuery();
  const updateProfileMutation = useUpdateInstituteAdminProfileMutation();

  const form = useForm<InstituteAdminProfileSchemaValues>({
    resolver: zodResolver(instituteAdminProfileSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      phone: "",
    },
  });

  useEffect(() => {
    if (!profileQuery.data) {
      return;
    }

    form.reset({
      firstName: profileQuery.data.firstName,
      lastName: profileQuery.data.lastName,
      phone: profileQuery.data.phone,
    });
  }, [form, profileQuery.data]);

  const onSubmit = async (values: InstituteAdminProfileSchemaValues) => {
    try {
      const updatedProfile = await updateProfileMutation.mutateAsync(values);

      setUser(updatedProfile);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: instituteAdminProfileQueryKeys.profile }),
        queryClient.invalidateQueries({ queryKey: authQueryKeys.me }),
        queryClient.invalidateQueries({ queryKey: instituteAdminDashboardQueryKeys.summary }),
      ]);

      toast.success("Profile updated successfully.");
    } catch (error) {
      const hasFieldErrors = applyApiFieldErrors(error, form.setError);

      if (!hasFieldErrors) {
        toast.error(error instanceof ApiClientError ? error.message : "Unable to update profile.");
      }
    }
  };

  if (profileQuery.isLoading) {
    return <LoadingState title="Loading profile" description="Fetching your account details." />;
  }

  if (profileQuery.isError) {
    return (
      <ErrorState
        description="We could not load your profile right now."
        onAction={() => profileQuery.refetch()}
      />
    );
  }

  const profile = profileQuery.data;

  if (!profile) {
    return <LoadingState title="Loading profile" description="Fetching your account details." />;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Profile"
        description="Review your account details and update the fields available in Phase 1."
      />

      <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <Card className="bg-white/90">
          <CardHeader>
            <CardTitle>Account summary</CardTitle>
            <CardDescription>Your current role, status, and assigned institute.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="space-y-1">
              <p className="text-sm font-medium text-muted-foreground">Full name</p>
              <p className="font-semibold">
                {profile.firstName} {profile.lastName}
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-sm font-medium text-muted-foreground">Email</p>
              <p className="font-medium">{profile.email}</p>
            </div>
            <div className="space-y-1">
              <p className="text-sm font-medium text-muted-foreground">Role</p>
              <p className="font-medium">{profile.role}</p>
            </div>
            <div className="space-y-1">
              <p className="text-sm font-medium text-muted-foreground">Status</p>
              <StatusBadge status={profile.status} />
            </div>
            <div className="space-y-1">
              <p className="text-sm font-medium text-muted-foreground">Institute</p>
              <p className="font-medium">{profile.institute?.name ?? "Not assigned"}</p>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white/90">
          <CardHeader>
            <CardTitle>Edit profile</CardTitle>
            <CardDescription>Only supported profile fields are editable in this phase.</CardDescription>
          </CardHeader>
          <CardContent>
            <form className="space-y-6" noValidate onSubmit={form.handleSubmit(onSubmit)}>
              <div className="grid gap-5 md:grid-cols-2">
                <TextField
                  id="firstName"
                  label="First name"
                  required
                  {...form.register("firstName")}
                  error={form.formState.errors.firstName?.message}
                />
                <TextField
                  id="lastName"
                  label="Last name"
                  required
                  {...form.register("lastName")}
                  error={form.formState.errors.lastName?.message}
                />
                <TextField
                  disabled
                  id="email"
                  label="Email"
                  readOnly
                  value={profile.email}
                />
                <TextField
                  id="phone"
                  label="Phone"
                  required
                  {...form.register("phone")}
                  error={form.formState.errors.phone?.message}
                />
              </div>

              <div className="flex justify-end">
                <LoadingButton
                  isLoading={updateProfileMutation.isPending}
                  loadingLabel="Saving profile..."
                  type="submit"
                >
                  Save changes
                </LoadingButton>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
