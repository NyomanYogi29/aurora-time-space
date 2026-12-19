import { ChatChannel } from "@aurora/database";
import type { AiChatRequest } from "@aurora/types";
import { streamSSE } from "hono/streaming";
import { ok } from "../lib/response";
import type { AuthContext } from "../middleware/authMiddleware";
import { getValidated } from "../middleware/validateMiddleware";
import type { IAiService } from "../service/ai/IAiService";
import { aiService } from "../service/ai/ai.service";
import type { IAiHandler } from "./IAiHandler";

/**
 * HTTP handler for AI chat, streaming, and conversation routes.
 */
export class AiHandler implements IAiHandler {
  constructor(private readonly service: IAiService = aiService) {}

  postAiChat = async (c: AuthContext): Promise<Response> => {
    const user = c.get("user");
    const body = getValidated<AiChatRequest>(c, "json");

    const response = await this.service.processMessage({
      userId: user.id,
      conversationId: body.conversationId,
      channel: ChatChannel.WEB,
      message: body.message,
    });

    return ok(c, response, "AI response generated");
  };

  postAiChatStream = async (c: AuthContext): Promise<Response> => {
    const user = c.get("user");
    const body = getValidated<AiChatRequest>(c, "json");

    return streamSSE(c, async (stream) => {
      try {
        await this.service.streamMessage(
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

  getAiConversations = async (c: AuthContext): Promise<Response> => {
    const user = c.get("user");
    const conversations = await this.service.listConversations(user.id);
    return ok(c, conversations, "AI conversations fetched");
  };

  getAiConversationDetail = async (c: AuthContext): Promise<Response> => {
    const user = c.get("user");
    const { id } = getValidated<{ id: string }>(c, "param");
    const conversation = await this.service.getConversationDetail(id, user.id);
    return ok(c, conversation, "AI conversation detail fetched");
  };

  deleteAiConversation = async (c: AuthContext): Promise<Response> => {
    const user = c.get("user");
    const { id } = getValidated<{ id: string }>(c, "param");
    const deleted = await this.service.deleteConversation(id, user.id);
    return ok(c, deleted, "AI conversation deleted");
  };
}

export const aiHandler: IAiHandler = new AiHandler();

export const {
  postAiChat,
  postAiChatStream,
  getAiConversations,
  getAiConversationDetail,
  deleteAiConversation,
} = aiHandler;
