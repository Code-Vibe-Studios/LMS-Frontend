"use client";

import { useMutation } from "@tanstack/react-query";

import { updateInstituteAdminProfileRequest } from "@/features/institute-admin/profile/api/profile.service";

export function useUpdateInstituteAdminProfileMutation() {
  return useMutation({
    mutationFn: updateInstituteAdminProfileRequest,
  });
}
