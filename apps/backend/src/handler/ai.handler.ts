import { ChatChannel } from "@aurora/database";
import { aiChatSchema, idParamSchema } from "@aurora/types";
import { streamSSE } from "hono/streaming";
import { ok } from "../lib/response";
import type { AuthContext } from "../middleware/authMiddleware";
import { aiService } from "../service/ai/ai.service";

export const postAiChat = async (c: AuthContext) => {
  const user = c.get("user");
  const body = aiChatSchema.parse(await c.req.json());

  const response = await aiService.processMessage({
    userId: user.id,
    conversationId: body.conversationId,
    channel: ChatChannel.WEB,
    message: body.message,
  });

  return ok(c, response, "AI response generated");
};

export const postAiChatStream = async (c: AuthContext) => {
  const user = c.get("user");
  const body = aiChatSchema.parse(await c.req.json());

  return streamSSE(c, async (stream) => {
    try {
      await aiService.streamMessage(
        {
          userId: user.id,
          conversationId: body.conversationId,
          channel: ChatChannel.WEB,
          message: body.message,
        },
        async (event) => {
          await stream.writeSSE({
            event: event.type,
            data: JSON.stringify(event),
          });
        },
      );
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Gagal memproses AI stream";
      await stream.writeSSE({
        event: "error",
        data: JSON.stringify({ type: "error", message }),
      });
    }
  });
};

export const getAiConversations = async (c: AuthContext) => {
  const user = c.get("user");
  const conversations = await aiService.listConversations(user.id);
  return ok(c, conversations, "AI conversations fetched");
};

export const getAiConversationDetail = async (c: AuthContext) => {
  const user = c.get("user");
  const { id } = idParamSchema.parse(c.req.param());
  const conversation = await aiService.getConversationDetail(id, user.id);
  return ok(c, conversation, "AI conversation detail fetched");
};

export const deleteAiConversation = async (c: AuthContext) => {
  const user = c.get("user");
  const { id } = idParamSchema.parse(c.req.param());
  const deleted = await aiService.deleteConversation(id, user.id);
  return ok(c, deleted, "AI conversation deleted");
};
