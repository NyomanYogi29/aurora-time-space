import type { Context } from "hono";

/**
 * HTTP handler contract for public space endpoints.
 */
export interface ISpaceHandler {
  getSpaces(c: Context): Promise<Response>;
  getSpaceSlugs(c: Context): Promise<Response>;
  getSpaceDetail(c: Context): Promise<Response>;
  getSpaceAvailability(c: Context): Promise<Response>;
}
