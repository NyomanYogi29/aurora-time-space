"use client";

import { useQuery } from "@tanstack/react-query";
import { spacesService } from "@/service/spaces.service";

export function useSpaceAvailability(
  slug: string,
  date: string,
  enabled = true,
) {
  const query = useQuery({
    queryKey: ["spaces", "availability", slug, date],
    queryFn: () => spacesService.getSpaceAvailability(slug, date),
    enabled: enabled && Boolean(slug && date),
    staleTime: 10_000,
    refetchOnWindowFocus: true,
  });

  return {
    data: query.data ?? null,
    slots: query.data?.slots ?? [],
    loading: query.isLoading,
    isFetching: query.isFetching,
    error: query.error instanceof Error ? query.error.message : null,
    refetch: query.refetch,
  };
}
