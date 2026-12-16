import type {
  AiAgentConfig,
  AiConversation,
  AiGuardrailLog,
  AiMessage,
} from "@aurora/database";
import type {
  AiConversationWithMessagesRecord,
  AiTransactionUserRecord,
  CreateAiMessageData,
  CreateConversationData,
  CreateGuardrailLogData,
} from "../types";

/**
 * Contract for AI agent configuration, conversations, messages, and guardrail logs.
 */
export interface IAiRepository {
  getActiveAgentConfig(): Promise<AiAgentConfig | null>;
  createGuardrailLog(data: CreateGuardrailLogData): Promise<AiGuardrailLog>;
  findTransactionUser(userId: string): Promise<AiTransactionUserRecord | null>;
  findConversationById(id: string): Promise<AiConversation | null>;
  findLatestWhatsAppConversation(
    userId: string,
    externalChatId: string,
  ): Promise<AiConversation | null>;
  createConversation(data: CreateConversationData): Promise<AiConversation>;
  touchConversation(id: string): Promise<AiConversation>;
  createMessage(data: CreateAiMessageData): Promise<AiMessage>;
  findRecentMessages(
    conversationId: string,
    limit?: number,
  ): Promise<AiMessage[]>;
  findUserConversations(userId: string): Promise<AiConversation[]>;
  findConversationWithMessages(
    id: string,
  ): Promise<AiConversationWithMessagesRecord | null>;
  deleteConversation(id: string): Promise<AiConversation>;
}
