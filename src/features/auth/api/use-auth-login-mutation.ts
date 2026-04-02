"use client";

import { useMutation } from "@tanstack/react-query";

import { loginRequest } from "@/features/auth/api/auth.service";

export function useAuthLoginMutation() {
  return useMutation({
    mutationFn: loginRequest,
  });
}
