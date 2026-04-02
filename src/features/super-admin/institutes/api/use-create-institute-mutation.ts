"use client";

import { useMutation } from "@tanstack/react-query";

import { createInstituteRequest } from "@/features/super-admin/institutes/api/institutes.service";

export function useCreateInstituteMutation() {
  return useMutation({
    mutationFn: createInstituteRequest,
  });
}
