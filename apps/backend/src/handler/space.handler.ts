import {
  availabilityQuerySchema,
  listSpacesQuerySchema,
  spaceSlugParamSchema,
} from "@aurora/types";
import type { Context } from "hono";
import { ok } from "../lib/response";
import type { ISpaceService } from "../service/ISpaceService";
import { spaceService } from "../service/space.service";
import type { ISpaceHandler } from "./ISpaceHandler";

/**
 * HTTP handler for public space routes.
 */
export class SpaceHandler implements ISpaceHandler {
  constructor(private readonly service: ISpaceService = spaceService) {}

  getSpaces = async (c: Context): Promise<Response> => {
    const query = listSpacesQuerySchema.parse(c.req.query());
    const result = await this.service.listSpaces(query);

    return ok(
      c,
      result.items,
      "Spaces fetched",
      200,
      result.pagination,
    );
  };

  getSpaceSlugs = async (c: Context): Promise<Response> => {
    const slugs = await this.service.listApprovedSlugs();
    return ok(c, slugs, "Space slugs fetched");
  };

  getSpaceDetail = async (c: Context): Promise<Response> => {
    const { slug } = spaceSlugParamSchema.parse(c.req.param());
    const detail = await this.service.getSpaceDetailBySlug(slug);
    return ok(c, detail, "Space detail fetched");
  };

  getSpaceAvailability = async (c: Context): Promise<Response> => {
    const { slug } = spaceSlugParamSchema.parse(c.req.param());
    const { date } = availabilityQuerySchema.parse(c.req.query());
    const availability = await this.service.getSpaceAvailability(slug, date);
    return ok(c, availability, "Space availability fetched");
  };
}

export const spaceHandler: ISpaceHandler = new SpaceHandler();

export const {
  getSpaces,
  getSpaceSlugs,
  getSpaceDetail,
  getSpaceAvailability,
} = spaceHandler;
