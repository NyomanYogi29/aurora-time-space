import type { ReactNode } from "react";
import { EmptyState } from "@aurora/ui/components/data-state/empty-state";
import { ErrorState } from "@aurora/ui/components/data-state/error-state";

export interface DataStateProps<T> {
  isLoading: boolean;
  isError: boolean;
  isRetrying?: boolean;
  error?: unknown;
  data: T | undefined;
  /** Predicate to determine whether valid data represents an empty collection. */
  isEmpty?: (data: T) => boolean;
  onRetry?: () => void;
  /** State 1: Skeleton UI matching the target layout. */
  loadingFallback: ReactNode;
  /** State 2: Optional custom error UI; defaults to ErrorState. */
  errorFallback?: ReactNode;
  /** State 3: Optional custom empty UI; defaults to EmptyState. */
  emptyFallback?: ReactNode;
  /** State 4 & 5: Render function for Ideal and Partial/Overflow content. */
  children: (data: T) => ReactNode;
}

function getErrorMessage(error: unknown): string | undefined {
  if (!error) return undefined;
  if (typeof error === "string") return error;
  if (error instanceof Error) return error.message;
  return undefined;
}

/**
 * Orchestrates States 1–4 of the Standard 5-State Data Lifecycle
 * (Loading -> Error -> Empty -> Ideal/Overflow) with a single declarative boundary.
 */
export function DataState<T>({
  isLoading,
  isError,
  isRetrying = false,
  error,
  data,
  isEmpty,
  onRetry,
  loadingFallback,
  errorFallback,
  emptyFallback,
  children,
}: DataStateProps<T>) {
  if (isLoading) {
    return <>{loadingFallback}</>;
  }

  if (isError) {
    if (errorFallback) {
      return <>{errorFallback}</>;
    }
    return (
      <ErrorState
        message={getErrorMessage(error)}
        onRetry={onRetry}
        isRetrying={isRetrying}
      />
    );
  }

  const defaultIsEmpty =
    data === undefined ||
    data === null ||
    (Array.isArray(data) && data.length === 0);

  if (
    data === undefined ||
    data === null ||
    (isEmpty ? isEmpty(data) : defaultIsEmpty)
  ) {
    return <>{emptyFallback ?? <EmptyState />}</>;
  }

  return <>{children(data)}</>;
}
