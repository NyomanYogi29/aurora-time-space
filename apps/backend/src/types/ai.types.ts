import type { ChatChannel, ChatMessageRole, Prisma } from "@aurora/database";
import type { AiReasoningEffort } from "@aurora/types";
import type { ModelMessage, ToolSet } from "ai";

export interface RunAgentTextInput {
  model?: string;
  reasoningEffort?: AiReasoningEffort;
  system: string;
  messages: ModelMessage[];
  tools?: ToolSet;
  maxSteps?: number;
  temperature?: number;
}

export interface ExecutedToolRecord {
  toolName: string;
  input: unknown;
  output: unknown;
}

export interface RunAgentTextResult {
  text: string;
  stepsCount: number;
  executedTools: ExecutedToolRecord[];
}

export type GuardrailCategory =
  | "PROMPT_INJECTION"
  | "OFF_TOPIC"
  | "UNAUTHENTICATED_BOOKING";

export type GuardrailCheckResult =
  | { blocked: false }
  | {
      blocked: true;
      category: GuardrailCategory;
      reason: string;
      replyText: string;
    };

export interface AiTransactionUserRecord {
  id: string;
  name: string;
  email: string;
  phoneNumber: string | null;
}

export type AiConversationWithMessagesRecord = Prisma.AiConversationGetPayload<{
  include: {
    messages: true;
  };
}>;

export interface CreateGuardrailLogData {
  userId?: string | null;
  channel: ChatChannel;
  userMessage: string;
  reason: string;
  category: string;
}

export interface CreateConversationData {
  userId: string;
  channel: ChatChannel;
  externalChatId?: string | null;
  title?: string | null;
}

export interface CreateAiMessageData {
  conversationId: string;
  role: ChatMessageRole;
  content: string;
  metadata?: Prisma.InputJsonValue;
}
