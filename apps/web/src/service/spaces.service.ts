import type {
  Pagination,
  SpaceAvailabilityDto,
  SpaceDetailDto,
  SpaceListQuery,
  SpaceSummaryDto,
} from "@aurora/types";
import { api } from "@/lib/axios";

export interface PaginatedResult<T> {
  items: T[];
  pagination?: Pagination;
}

export const spacesService = {
  async getSpaces(
    query?: SpaceListQuery,
  ): Promise<PaginatedResult<SpaceSummaryDto>> {
    const res = await api.get<SpaceSummaryDto[]>("/api/spaces", {
      params: query,
    });
    return {
      items: res.data,
      pagination: res.meta.pagination,
    };
  },

  async getSpaceSlugs(): Promise<string[]> {
    const res = await api.get<string[]>("/api/spaces/slugs");
    return res.data;
  },

  async getSpaceBySlug(slug: string): Promise<SpaceDetailDto> {
    const res = await api.get<SpaceDetailDto>(
      `/api/spaces/${encodeURIComponent(slug)}`,
    );
    return res.data;
  },

  async getSpaceAvailability(
    slug: string,
    date: string,
  ): Promise<SpaceAvailabilityDto> {
    const res = await api.get<SpaceAvailabilityDto>(
      `/api/spaces/${encodeURIComponent(slug)}/availability`,
      { params: { date } },
    );
    return res.data;
  },
};
