"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@aurora/ui/components/ui/button";
import { cn } from "@aurora/ui/lib/utils";

export interface PaginationControlsProps {
  page: number;
  totalPages: number;
  totalItems: number;
  limit: number;
  onPageChange: (nextPage: number) => void;
  isLoading?: boolean;
  className?: string;
}

/**
 * State 5 (Partial / Overflow): page-and-limit pagination bar for large datasets.
 */
export function PaginationControls({
  page,
  totalPages,
  totalItems,
  limit,
  onPageChange,
  isLoading = false,
  className,
}: PaginationControlsProps) {
  if (totalPages <= 1 && totalItems <= limit) {
    return null;
  }

  const startItem = totalItems === 0 ? 0 : (page - 1) * limit + 1;
  const endItem = Math.min(page * limit, totalItems);

  return (
    <div
      data-slot="pagination-controls"
      className={cn(
        "flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3 text-xs text-muted-foreground",
        className,
      )}
    >
      <span>
        Menampilkan <strong className="text-foreground">{startItem}</strong>–
        <strong className="text-foreground">{endItem}</strong> dari{" "}
        <strong className="text-foreground">{totalItems}</strong> data
      </span>

      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={page <= 1 || isLoading}
          onClick={() => onPageChange(page - 1)}
        >
          <ChevronLeft className="size-3.5" aria-hidden="true" />
          Sebelumnya
        </Button>
        <span className="min-w-20 text-center font-medium text-foreground">
          Hal {page} / {Math.max(1, totalPages)}
        </span>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={page >= totalPages || isLoading}
          onClick={() => onPageChange(page + 1)}
        >
          Berikutnya
          <ChevronRight className="size-3.5" aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}
