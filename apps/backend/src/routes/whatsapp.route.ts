import {
  linkWhatsAppAccountSchema,
  whatsappTokenParamSchema,
} from "@aurora/types";
import { Hono } from "hono";
import {
  getWhatsAppTokenInfo,
  linkWhatsAppAccount,
} from "../handler/whatsapp.handler";
import { requireAuth } from "../middleware/authMiddleware";
import { validate } from "../middleware/validateMiddleware";

export const whatsappRoute = new Hono()
  .get(
    "/token/:token",
    validate("param", whatsappTokenParamSchema),
    getWhatsAppTokenInfo,
  )
  .post(
    "/link-account",
    requireAuth,
    validate("json", linkWhatsAppAccountSchema),
    linkWhatsAppAccount,
  );
