"use client";

import { useQuery } from "@tanstack/react-query";

import {
  getInstitutesRequest,
  instituteQueryKeys,
} from "@/features/super-admin/institutes/api/institutes.service";
import type { InstituteListParams } from "@/types/institute";

export function useInstitutesQuery(params: InstituteListParams) {
  return useQuery({
    queryKey: instituteQueryKeys.list(params),
    queryFn: () => getInstitutesRequest(params),
    placeholderData: (previousData) => previousData,
  });
}
