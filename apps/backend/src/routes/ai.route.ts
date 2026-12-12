import { aiChatSchema, idParamSchema } from "@aurora/types";
import { Hono } from "hono";
import {
  deleteAiConversation,
  getAiConversationDetail,
  getAiConversations,
  postAiChat,
} from "../handler/ai.handler";
import type { AuthVariables } from "../middleware/authMiddleware";
import { validate } from "../middleware/validateMiddleware";

export const aiRoute = new Hono<{ Variables: AuthVariables }>()
  .post("/chat", validate("json", aiChatSchema), postAiChat)
  .get("/conversations", getAiConversations)
  .get(
    "/conversations/:id",
    validate("param", idParamSchema),
    getAiConversationDetail,
  )
  .delete(
    "/conversations/:id",
    validate("param", idParamSchema),
    deleteAiConversation,
  );
