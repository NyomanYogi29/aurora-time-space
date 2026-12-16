import {
  linkWhatsAppAccountSchema,
  whatsappTokenParamSchema,
} from "@aurora/types";
import { Hono } from "hono";
import { container } from "../container";
import type { IWhatsAppHandler } from "../handler/IWhatsAppHandler";
import { requireAuth } from "../middleware/authMiddleware";
import { validate } from "../middleware/validateMiddleware";

export function createWhatsAppRoute(
  handler: IWhatsAppHandler = container.handlers.whatsapp,
) {
  return new Hono()
    .get(
      "/token/:token",
      validate("param", whatsappTokenParamSchema),
      handler.getWhatsAppTokenInfo,
    )
    .post(
      "/link-account",
      requireAuth,
      validate("json", linkWhatsAppAccountSchema),
      handler.linkWhatsAppAccount,
    );
}

export const whatsappRoute = createWhatsAppRoute();
