"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";

import { FormField } from "@/components/forms/form-field";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { InlineError } from "@/components/ui/inline-error";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/ui/page-header";
import {
  changePasswordSchema,
  type ChangePasswordInput,
  type ChangePasswordValues,
  updateProfileSchema,
  type UpdateProfileInput,
  type UpdateProfileValues,
} from "@/features/profile/schemas/profile-schemas";
import { useChangeMyPasswordMutation, useMyProfileQuery, useUpdateMyProfileMutation } from "@/features/profile/hooks/use-profile";
import { getApiErrorMessage, getApiFieldErrors } from "@/lib/api/client";

const updateProfileDefaultValues: UpdateProfileInput = {
  firstName: "",
  lastName: "",
};

const changePasswordDefaultValues: ChangePasswordInput = {
  currentPassword: "",
  newPassword: "",
  confirmPassword: "",
};

export function ProfilePage() {
  const profileQuery = useMyProfileQuery();
  const updateProfileMutation = useUpdateMyProfileMutation();
  const changePasswordMutation = useChangeMyPasswordMutation();
  const [profileFormError, setProfileFormError] = useState<string | null>(null);
  const [passwordFormError, setPasswordFormError] = useState<string | null>(null);
  const profile = profileQuery.data;

  const profileForm = useForm<UpdateProfileInput, undefined, UpdateProfileValues>({
    resolver: zodResolver(updateProfileSchema),
    mode: "onChange",
    defaultValues: updateProfileDefaultValues,
  });

  const passwordForm = useForm<ChangePasswordInput, undefined, ChangePasswordValues>({
    resolver: zodResolver(changePasswordSchema),
    mode: "onChange",
    defaultValues: changePasswordDefaultValues,
  });

  useEffect(() => {
    if (!profile) {
      return;
    }

    profileForm.reset({
      firstName: profile.firstName,
      lastName: profile.lastName,
    });
  }, [profile, profileForm]);

  const handleProfileSubmit = profileForm.handleSubmit(async (values) => {
    setProfileFormError(null);
    profileForm.clearErrors(["firstName", "lastName"]);

    try {
      await updateProfileMutation.mutateAsync({
        firstName: values.firstName,
        lastName: values.lastName,
      });
    } catch (error) {
      const fieldErrors = getApiFieldErrors(error);
      const firstNameError = fieldErrors.firstName ?? fieldErrors.first_name;
      const lastNameError = fieldErrors.lastName ?? fieldErrors.last_name;

      if (firstNameError) {
        profileForm.setError("firstName", {
          type: "server",
          message: firstNameError,
        });
      }

      if (lastNameError) {
        profileForm.setError("lastName", {
          type: "server",
          message: lastNameError,
        });
      }

      if (!firstNameError && !lastNameError) {
        setProfileFormError(getApiErrorMessage(error, "Unable to update your profile."));
      }
    }
  });

  const handlePasswordSubmit = passwordForm.handleSubmit(async (values) => {
    setPasswordFormError(null);
    passwordForm.clearErrors(["currentPassword", "newPassword", "confirmPassword"]);

    try {
      await changePasswordMutation.mutateAsync({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
        confirmPassword: values.confirmPassword,
      });
      passwordForm.reset(changePasswordDefaultValues);
    } catch (error) {
      const fieldErrors = getApiFieldErrors(error);
      const currentPasswordError = fieldErrors.currentPassword ?? fieldErrors.current_password;
      const newPasswordError = fieldErrors.newPassword ?? fieldErrors.new_password;
      const confirmPasswordError = fieldErrors.confirmPassword ?? fieldErrors.confirm_password;

      if (currentPasswordError) {
        passwordForm.setError("currentPassword", {
          type: "server",
          message: currentPasswordError,
        });
      }

      if (newPasswordError) {
        passwordForm.setError("newPassword", {
          type: "server",
          message: newPasswordError,
        });
      }

      if (confirmPasswordError) {
        passwordForm.setError("confirmPassword", {
          type: "server",
          message: confirmPasswordError,
        });
      }

      if (!currentPasswordError && !newPasswordError && !confirmPasswordError) {
        setPasswordFormError(getApiErrorMessage(error, "Unable to change your password."));
      }
    }
  });

  if (profileQuery.isLoading && !profile) {
    return (
      <div className="space-y-6">
        <div className="h-32 animate-pulse rounded-[32px] bg-ink-50" />
        <div className="h-[480px] animate-pulse rounded-[28px] bg-ink-50" />
      </div>
    );
  }

  if (profileQuery.isError || !profile) {
    return (
      <Card className="space-y-4">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-ocean-600">Profile</p>
        <h1 className="font-display text-4xl text-ink-900">Profile unavailable</h1>
        <InlineError message="We couldn't load your profile right now. Please refresh and try again." />
        <Button type="button" variant="outline" onClick={() => void profileQuery.refetch()}>
          Retry
        </Button>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Account"
        title="My profile"
        description="Review your account details, update your name, and manage password security."
      />

      <section className="grid gap-6 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <div className="space-y-6">
          <Card className="space-y-4">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-ocean-600">Profile details</p>
            <div className="grid gap-4 md:grid-cols-2">
              <ReadOnlyField label="First name" value={profile.firstName} />
              <ReadOnlyField label="Last name" value={profile.lastName} />
              <ReadOnlyField
                label="Email"
                value={profile.email}
                helperText="Email cannot be changed from profile."
              />
              <ReadOnlyField
                label="Mobile / phone"
                value={profile.phone || "Not available"}
                helperText="Mobile number cannot be changed from profile."
              />
              <ReadOnlyField label="Role" value={formatRole(profile.role)} />
              <ReadOnlyField label="Status" value={profile.status ? formatStatus(profile.status) : "Not available"} />
              <ReadOnlyField
                label="Institute"
                value={profile.instituteName || "Not available"}
                className="md:col-span-2"
              />
            </div>
          </Card>

          <Card className="space-y-4">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-ocean-600">Edit profile</p>
            <h2 className="text-2xl font-semibold text-ink-900">Update your name</h2>
            <p className="text-sm leading-6 text-ink-500">
              Only first name and last name are editable from this page.
            </p>

            {profileFormError ? <InlineError message={profileFormError} /> : null}

            <form className="space-y-4" onSubmit={handleProfileSubmit}>
              <div className="grid gap-4 md:grid-cols-2">
                <FormField label="First name" required error={profileForm.formState.errors.firstName?.message}>
                  <Input placeholder="First name" {...profileForm.register("firstName")} />
                </FormField>
                <FormField label="Last name" required error={profileForm.formState.errors.lastName?.message}>
                  <Input placeholder="Last name" {...profileForm.register("lastName")} />
                </FormField>
              </div>

              <div className="flex justify-end">
                <Button
                  disabled={!profileForm.formState.isValid || updateProfileMutation.isPending}
                  isLoading={updateProfileMutation.isPending}
                  size="lg"
                  type="submit"
                >
                  Save profile
                </Button>
              </div>
            </form>
          </Card>
        </div>

        <Card className="space-y-4">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-ocean-600">Security</p>
          <h2 className="text-2xl font-semibold text-ink-900">Change password</h2>
          <p className="text-sm leading-6 text-ink-500">
            Choose a strong password with uppercase, lowercase, number, and special character.
          </p>

          {passwordFormError ? <InlineError message={passwordFormError} /> : null}

          <form className="space-y-4" onSubmit={handlePasswordSubmit}>
            <FormField label="Current password" required error={passwordForm.formState.errors.currentPassword?.message}>
              <Input autoComplete="current-password" placeholder="Enter current password" type="password" {...passwordForm.register("currentPassword")} />
            </FormField>
            <FormField label="New password" required error={passwordForm.formState.errors.newPassword?.message}>
              <Input autoComplete="new-password" placeholder="Create new password" type="password" {...passwordForm.register("newPassword")} />
            </FormField>
            <FormField label="Confirm new password" required error={passwordForm.formState.errors.confirmPassword?.message}>
              <Input autoComplete="new-password" placeholder="Re-enter new password" type="password" {...passwordForm.register("confirmPassword")} />
            </FormField>

            <div className="flex justify-end">
              <Button
                disabled={!passwordForm.formState.isValid || changePasswordMutation.isPending}
                isLoading={changePasswordMutation.isPending}
                size="lg"
                type="submit"
              >
                Update password
              </Button>
            </div>
          </form>
        </Card>
      </section>
    </div>
  );
}

function ReadOnlyField({
  label,
  value,
  helperText,
  className,
}: {
  label: string;
  value: string;
  helperText?: string;
  className?: string;
}) {
  return (
    <div className={className}>
      <FormField label={label} description={helperText}>
        <Input className="bg-ink-50 text-ink-600 focus:border-ink-200 focus:ring-0" readOnly value={value} />
      </FormField>
    </div>
  );
}

function formatRole(role: string) {
  return role
    .split("_")
    .map((part) => `${part.charAt(0)}${part.slice(1).toLowerCase()}`)
    .join(" ");
}

function formatStatus(status: string) {
  return `${status.charAt(0)}${status.slice(1).toLowerCase()}`;
}
