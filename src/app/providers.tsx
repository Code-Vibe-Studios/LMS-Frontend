"use client";

import { useState } from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "sonner";

import { createQueryClient } from "@/lib/api/query-client";
import { AuthBootstrap } from "@/features/auth/components/auth-bootstrap";

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(() => createQueryClient());

  return (
    <QueryClientProvider client={queryClient}>
      <AuthBootstrap>{children}</AuthBootstrap>
      <Toaster closeButton richColors position="top-right" />
    </QueryClientProvider>
  );
}
