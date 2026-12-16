import type { SpaceListQuery } from "@aurora/types";
import type {
  ApprovedSpaceDetailRecord,
  ApprovedSpaceIdentity,
  ApprovedSpaceSlugRecord,
  ApprovedSpacesResult,
  SpaceAvailabilitySlotsResult,
} from "../types";

/**
 * Contract for accessing and querying space data.
 */
export interface ISpaceRepository {
  findApprovedSpaces(query: SpaceListQuery): Promise<ApprovedSpacesResult>;
  findApprovedSlugs(): Promise<ApprovedSpaceSlugRecord[]>;
  findApprovedSpaceBySlug(slug: string): Promise<ApprovedSpaceDetailRecord | null>;
  findApprovedSpaceIdentityBySlug(
    slug: string,
  ): Promise<ApprovedSpaceIdentity | null>;
  findAvailabilitySlots(
    spaceId: string,
    date: Date,
  ): Promise<SpaceAvailabilitySlotsResult>;
}
