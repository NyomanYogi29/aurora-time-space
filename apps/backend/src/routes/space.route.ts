import { Hono } from "hono";
import {
  availabilityQuerySchema,
  getSpaceAvailability,
  getSpaceDetail,
  getSpaces,
  getSpaceSlugs,
  listSpacesQuerySchema,
  spaceSlugParamSchema,
} from "../handler/space.handler";
import { validate } from "../middleware/validateMiddleware";

export const spaceRoute = new Hono()
  .get("/", validate("query", listSpacesQuerySchema), getSpaces)
  .get("/slugs", getSpaceSlugs)
  .get("/:slug", validate("param", spaceSlugParamSchema), getSpaceDetail)
  .get(
    "/:slug/availability",
    validate("param", spaceSlugParamSchema),
    validate("query", availabilityQuerySchema),
    getSpaceAvailability,
  );
