"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { getApiErrorMessage } from "@/lib/api/client";
import { queryKeys } from "@/lib/api/query-keys";
import { batchesService } from "@/lib/api/services";

export function useBatchesQuery() {
  return useQuery({
    queryKey: queryKeys.batches,
    queryFn: batchesService.list,
  });
}

export function useCreateBatchMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: batchesService.create,
    onSuccess: () => {
      toast.success("Batch created successfully.");
      queryClient.invalidateQueries({ queryKey: queryKeys.batches });
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Unable to create batch."));
    },
  });
}
