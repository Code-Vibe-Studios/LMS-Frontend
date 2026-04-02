import { ChevronLeft, ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/button";

interface PaginationControlsProps {
  page: number;
  totalPages: number;
  isLastPage: boolean;
  isLoading?: boolean;
  onPrevious: () => void;
  onNext: () => void;
}

export function PaginationControls({
  page,
  totalPages,
  isLastPage,
  isLoading,
  onPrevious,
  onNext,
}: PaginationControlsProps) {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-border/70 bg-secondary/35 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-sm text-muted-foreground">
        Page {page + 1} of {Math.max(totalPages, 1)}
      </p>
      <div className="flex gap-2">
        <Button disabled={page === 0 || isLoading} onClick={onPrevious} size="sm" variant="outline">
          <ChevronLeft className="size-4" />
          Previous
        </Button>
        <Button disabled={isLastPage || isLoading} onClick={onNext} size="sm">
          Next
          <ChevronRight className="size-4" />
        </Button>
      </div>
    </div>
  );
}
