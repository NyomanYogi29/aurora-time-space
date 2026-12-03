"use client";

import { AlertCircle, RefreshCw } from "lucide-react";
import { Button } from "@aurora/ui/components/ui/button";
import { cn } from "@aurora/ui/lib/utils";

export interface ErrorStateProps {
  /** Heading shown above the error details. */
  title?: string;
  /** Specific error message from the API or network layer. */
  message?: string;
  /** Callback triggered when the user clicks the Retry button. */
  onRetry?: () => void;
  /** Disables the Retry button and spins the icon while refetching. */
  isRetrying?: boolean;
  retryLabel?: string;
  className?: string;
}

/**
 * State 2 (Error State): displays a specific error message and a Retry button
 * that transitions the view back to the Loading State.
 */
export function ErrorState({
  title = "Gagal memuat data",
  message = "Terjadi kesalahan jaringan atau server. Silakan coba lagi.",
  onRetry,
  isRetrying = false,
  retryLabel = "Coba Lagi",
  className,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      data-slot="error-state"
      className={cn(
        "flex flex-col items-center justify-center gap-3 rounded-xl border border-destructive/30 bg-destructive/5 px-6 py-10 text-center",
        className,
      )}
    >
      <div className="flex size-10 items-center justify-center rounded-full bg-destructive/10 text-destructive">
        <AlertCircle className="size-5" aria-hidden="true" />
      </div>
      <div className="max-w-md space-y-1">
        <h3 className="text-sm font-semibold text-foreground">{title}</h3>
        <p className="text-sm text-muted-foreground">{message}</p>
      </div>
      {onRetry ? (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onRetry}
          disabled={isRetrying}
          className="mt-1"
        >
          <RefreshCw
            className={cn("size-3.5", isRetrying && "animate-spin")}
            aria-hidden="true"
          />
          {isRetrying ? "Memuat ulang..." : retryLabel}
        </Button>
      ) : null}
    </div>
  );
}
