import type { Context } from "hono";
import { z } from "zod";
import { ok } from "../lib/response";
import { spaceService } from "../service/space.service";

export const listSpacesQuerySchema = z.object({
  search: z.string().trim().optional(),
  category: z
    .enum(["MEETING_ROOM", "COWORKING_SPACE", "MUSIC_STUDIO"])
    .optional(),
  city: z.string().trim().optional(),
  minCapacity: z.coerce.number().int().min(1).optional(),
  minPrice: z.coerce.number().int().min(0).optional(),
  maxPrice: z.coerce.number().int().min(0).optional(),
  minRating: z.coerce.number().min(0).max(5).optional(),
  facility: z.string().trim().optional(),
  sort: z
    .enum(["popular", "rating", "price_asc", "price_desc", "newest"])
    .optional(),
  page: z.coerce.number().int().min(1).optional(),
  per_page: z.coerce.number().int().min(1).max(50).optional(),
});

export const spaceSlugParamSchema = z.object({
  slug: z.string().trim().min(1, "Slug ruang wajib diisi"),
});

export const availabilityQuerySchema = z.object({
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal harus YYYY-MM-DD"),
});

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
