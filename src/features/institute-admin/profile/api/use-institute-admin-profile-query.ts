"use client";

import { useQuery } from "@tanstack/react-query";

import {
  getInstituteAdminProfileRequest,
  instituteAdminProfileQueryKeys,
} from "@/features/institute-admin/profile/api/profile.service";

export function useInstituteAdminProfileQuery() {
  return useQuery({
    queryKey: instituteAdminProfileQueryKeys.profile,
    queryFn: getInstituteAdminProfileRequest,
  });
}
