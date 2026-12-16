import { aiChatSchema, idParamSchema } from "@aurora/types";
import { Hono } from "hono";
import { container } from "../container";
import type { IAiHandler } from "../handler/IAiHandler";
import type { AuthVariables } from "../middleware/authMiddleware";
import { validate } from "../middleware/validateMiddleware";

export function createAiRoute(handler: IAiHandler = container.handlers.ai) {
  return new Hono<{ Variables: AuthVariables }>()
    .post("/chat", validate("json", aiChatSchema), handler.postAiChat)
    .post(
      "/chat/stream",
      validate("json", aiChatSchema),
      handler.postAiChatStream,
    )
    .get("/conversations", handler.getAiConversations)
    .get(
      "/conversations/:id",
      validate("param", idParamSchema),
      handler.getAiConversationDetail,
    )
    .delete(
      "/conversations/:id",
      validate("param", idParamSchema),
      handler.deleteAiConversation,
    );
}

export const aiRoute = createAiRoute();
