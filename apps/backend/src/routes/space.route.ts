import {
  availabilityQuerySchema,
  listSpacesQuerySchema,
  spaceSlugParamSchema,
} from "@aurora/types";
import { Hono } from "hono";
import { container } from "../container";
import type { ISpaceHandler } from "../handler/ISpaceHandler";
import { validate } from "../middleware/validateMiddleware";

export function createSpaceRoute(
  handler: ISpaceHandler = container.handlers.space,
) {
  return new Hono()
    .get("/", validate("query", listSpacesQuerySchema), handler.getSpaces)
    .get("/slugs", handler.getSpaceSlugs)
    .get(
      "/:slug",
      validate("param", spaceSlugParamSchema),
      handler.getSpaceDetail,
    )
    .get(
      "/:slug/availability",
      validate("param", spaceSlugParamSchema),
      validate("query", availabilityQuerySchema),
      handler.getSpaceAvailability,
    );
}

export const spaceRoute = createSpaceRoute();
