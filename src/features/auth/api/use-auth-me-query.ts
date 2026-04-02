"use client";

import { useQuery } from "@tanstack/react-query";

import { authQueryKeys, getCurrentUserRequest } from "@/features/auth/api/auth.service";

interface UseAuthMeQueryOptions {
  enabled?: boolean;
}

export function useAuthMeQuery({ enabled = true }: UseAuthMeQueryOptions = {}) {
  return useQuery({
    queryKey: authQueryKeys.me,
    queryFn: getCurrentUserRequest,
    enabled,
    staleTime: 5 * 60 * 1000,
  });
}
