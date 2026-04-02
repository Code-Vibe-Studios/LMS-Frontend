"use client";

import { useMutation } from "@tanstack/react-query";

import { createInstituteAdminRequest } from "@/features/super-admin/institute-admins/api/institute-admins.service";

export function useCreateInstituteAdminMutation() {
  return useMutation({
    mutationFn: createInstituteAdminRequest,
  });
}
