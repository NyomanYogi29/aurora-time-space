import {
  availabilityQuerySchema,
  listSpacesQuerySchema,
  spaceSlugParamSchema,
} from "@aurora/types";
import { Hono } from "hono";
import {
  getSpaceAvailability,
  getSpaceDetail,
  getSpaces,
  getSpaceSlugs,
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
