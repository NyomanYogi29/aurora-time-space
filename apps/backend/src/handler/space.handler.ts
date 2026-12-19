import type { SpaceListQuery } from "@aurora/types";
import type { Context } from "hono";
import { ok } from "../lib/response";
import { getValidated } from "../middleware/validateMiddleware";
import type { ISpaceService } from "../service/ISpaceService";
import { spaceService } from "../service/space.service";
import type { ISpaceHandler } from "./ISpaceHandler";

/**
 * HTTP handler for public space routes.
 */
export class SpaceHandler implements ISpaceHandler {
  constructor(private readonly service: ISpaceService = spaceService) {}

  getSpaces = async (c: Context): Promise<Response> => {
    const query = getValidated<SpaceListQuery>(c, "query");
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
    const { slug } = getValidated<{ slug: string }>(c, "param");
    const detail = await this.service.getSpaceDetailBySlug(slug);
    return ok(c, detail, "Space detail fetched");
  };

  getSpaceAvailability = async (c: Context): Promise<Response> => {
    const { slug } = getValidated<{ slug: string }>(c, "param");
    const { date } = getValidated<{ date: string }>(c, "query");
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
