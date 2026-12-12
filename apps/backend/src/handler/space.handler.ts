import {
  availabilityQuerySchema,
  listSpacesQuerySchema,
  spaceSlugParamSchema,
} from "@aurora/types";
import type { Context } from "hono";
import { ok } from "../lib/response";
import { spaceService } from "../service/space.service";

export const getSpaces = async (c: Context) => {
  const query = listSpacesQuerySchema.parse(c.req.query());
  const result = await spaceService.listSpaces(query);

  return ok(
    c,
    result.items,
    "Spaces fetched",
    200,
    result.pagination,
  );
};

export const getSpaceSlugs = async (c: Context) => {
  const slugs = await spaceService.listApprovedSlugs();
  return ok(c, slugs, "Space slugs fetched");
};

export const getSpaceDetail = async (c: Context) => {
  const { slug } = spaceSlugParamSchema.parse(c.req.param());
  const detail = await spaceService.getSpaceDetailBySlug(slug);
  return ok(c, detail, "Space detail fetched");
};

export const getSpaceAvailability = async (c: Context) => {
  const { slug } = spaceSlugParamSchema.parse(c.req.param());
  const { date } = availabilityQuerySchema.parse(c.req.query());
  const availability = await spaceService.getSpaceAvailability(slug, date);
  return ok(c, availability, "Space availability fetched");
};
