import type { AuthContext } from "../middleware/authMiddleware";

/**
 * HTTP handler contract for AI chat, streaming, and conversation endpoints.
 */
export interface IAiHandler {
  postAiChat(c: AuthContext): Promise<Response>;
  postAiChatStream(c: AuthContext): Promise<Response>;
  getAiConversations(c: AuthContext): Promise<Response>;
  getAiConversationDetail(c: AuthContext): Promise<Response>;
  deleteAiConversation(c: AuthContext): Promise<Response>;
}
