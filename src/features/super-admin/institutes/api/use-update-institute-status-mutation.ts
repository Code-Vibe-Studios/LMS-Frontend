"use client";

import { useMutation } from "@tanstack/react-query";

import { updateInstituteStatusRequest } from "@/features/super-admin/institutes/api/institutes.service";

export function useUpdateInstituteStatusMutation() {
  return useMutation({
    mutationFn: updateInstituteStatusRequest,
  });
}
