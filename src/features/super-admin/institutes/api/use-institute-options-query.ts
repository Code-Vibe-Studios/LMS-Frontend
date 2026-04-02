"use client";

import { useQuery } from "@tanstack/react-query";

import {
  getInstituteOptionsRequest,
  instituteQueryKeys,
} from "@/features/super-admin/institutes/api/institutes.service";

export function useInstituteOptionsQuery() {
  return useQuery({
    queryKey: instituteQueryKeys.options,
    queryFn: getInstituteOptionsRequest,
    staleTime: 5 * 60 * 1000,
  });
}
