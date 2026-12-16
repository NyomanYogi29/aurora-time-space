import type { Pagination } from "@aurora/types";

/**
 * Builds standard pagination metadata from total item count and page parameters.
 */
export function buildPagination(
  total: number,
  page: number,
  perPage: number,
): Pagination {
  return {
    total,
    per_page: perPage,
    current_page: page,
    total_pages: Math.max(1, Math.ceil(total / perPage)),
  };
}
