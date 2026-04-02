"use client";

import { useQuery } from "@tanstack/react-query";

import {
  getInstituteByIdRequest,
  instituteQueryKeys,
} from "@/features/super-admin/institutes/api/institutes.service";

export function useInstituteQuery(id: number, enabled = true) {
  return useQuery({
    queryKey: instituteQueryKeys.detail(id),
    queryFn: () => getInstituteByIdRequest(id),
    enabled,
  });
}
