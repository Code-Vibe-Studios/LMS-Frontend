"use client";

import { useMutation } from "@tanstack/react-query";

import { authService } from "@/lib/api/services";

export function useLoginMutation() {
  return useMutation({
    mutationFn: authService.login,
  });
}
