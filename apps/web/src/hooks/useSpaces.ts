"use client";

import type { SpaceListQuery } from "@aurora/types";
import { useQuery } from "@tanstack/react-query";
import { spacesService } from "@/service/spaces.service";

export function useSpaces(filters?: SpaceListQuery, enabled = true) {
  const query = useQuery({
    queryKey: ["spaces", "list", filters ?? {}],
    queryFn: () => spacesService.getSpaces(filters),
    enabled,
  });

  const data = query.data?.items ?? [];

  return {
    data,
    pagination: query.data?.pagination,
    loading: query.isLoading,
    isFetching: query.isFetching,
    error: query.error instanceof Error ? query.error.message : null,
    empty: !query.isLoading && !query.error && data.length === 0,
    refetch: query.refetch,
  };
}
