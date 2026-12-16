import type {
  SpaceAvailabilityDto,
  SpaceDetailDto,
  SpaceListQuery,
} from "@aurora/types";
import type { SpaceListResult, SpaceSlugSummary } from "../types";

/**
 * Contract for public space business logic.
 */
export interface ISpaceService {
  listSpaces(query: SpaceListQuery): Promise<SpaceListResult>;
  listApprovedSlugs(): Promise<SpaceSlugSummary[]>;
  getSpaceDetailBySlug(slug: string): Promise<SpaceDetailDto>;
  getSpaceAvailability(
    slug: string,
    dateStr: string,
  ): Promise<SpaceAvailabilityDto>;
}
