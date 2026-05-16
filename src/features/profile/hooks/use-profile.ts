"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { profileApi } from "@/features/profile/api/profile-api";
import type { ChangeMyPasswordPayload, UpdateMyProfilePayload } from "@/features/profile/types/profile";
import { getApiErrorMessage } from "@/lib/api/client";
import { queryKeys } from "@/lib/api/queryKeys";
import { useAuthStore } from "@/store/auth-store";

export function useMyProfileQuery() {
  return useQuery({
    queryKey: queryKeys.profileMe,
    queryFn: profileApi.getMyProfile,
  });
}

export function useUpdateMyProfileMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UpdateMyProfilePayload) => profileApi.updateMyProfile(payload),
    onSuccess: (profile) => {
      useAuthStore.getState().updateUserName(profile.firstName, profile.lastName);
      queryClient.setQueryData(queryKeys.profileMe, profile);
      toast.success("Profile updated successfully.");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Unable to update your profile."));
    },
  });
}

export function useChangeMyPasswordMutation() {
  return useMutation({
    mutationFn: (payload: ChangeMyPasswordPayload) => profileApi.changeMyPassword(payload),
    onSuccess: (response) => {
      toast.success(response.message || "Password changed successfully.");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Unable to change your password."));
    },
  });
}
