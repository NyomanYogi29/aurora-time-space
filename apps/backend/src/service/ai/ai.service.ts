import {
  ChatChannel,
  ChatMessageRole,
  type Prisma,
} from "@aurora/database";
import type {
  AiChatResponse,
  AiConversationDto,
  AiMessageDto,
  AiRichCard,
} from "@aurora/types";
import type { ModelMessage } from "ai";
import { ApiError } from "../../lib/errors";
import type { IAiRepository } from "../../repository/IAiRepository";
import { aiRepository } from "../../repository/ai.repository";
import { aiGuardrails } from "./ai.guardrails";
import { createAiTools } from "./ai.tools";
import { openRouterClient } from "./openrouter.client";

function extractRichCards(metadata: unknown): AiRichCard[] | undefined {
  if (!metadata || typeof metadata !== "object") {
    return undefined;
  }

  const record = metadata as Record<string, unknown>;
  if (!Array.isArray(record.richCards) || record.richCards.length === 0) {
    return undefined;
  }

  return record.richCards as AiRichCard[];
}

function sanitizePlainText(raw: string): string {
  const lines = raw.split("\n");
  const cleanedLines: string[] = [];

  for (const line of lines) {
    // Drop Markdown table separator rows like |---|---| or | :--- | ---: |
    if (/^\s*\|?(\s*:?-{2,}:?\s*\|)+\s*:?-{2,}:?\s*\|?\s*$/.test(line)) {
      continue;
    }

    let next = line;

    // Convert Markdown table rows `| a | b |` -> `a • b`
    if (/^\s*\|.*\|\s*$/.test(next)) {
      const cells = next
        .trim()
        .replace(/^\|/, "")
        .replace(/\|$/, "")
        .split("|")
        .map((c) => c.trim())
        .filter(Boolean);
      next = cells.join(" • ");
    }

    // Strip heading markers `### Title` -> `Title`
    next = next.replace(/^#{1,6}\s+/, "");
    // Convert `- item` or `* item` at start of line to `• item`
    next = next.replace(/^(\s*)[-*]\s+/, "$1• ");
    // Strip bold/italic & inline code markers
    next = next
      .replace(/\*\*(.+?)\*\*/g, "$1")
      .replace(/__(.+?)__/g, "$1")
      .replace(/(?<!\*)\*([^*\n]+)\*(?!\*)/g, "$1")
      .replace(/`([^`]+)`/g, "$1");

    cleanedLines.push(next);
  }

  return cleanedLines.join("\n").replace(/\n{3,}/g, "\n\n").trim();
}

function mapMessageDto(msg: {
  id: string;
  conversationId: string;
  role: ChatMessageRole;
  content: string;
  metadata: unknown;
  createdAt: Date;
}): AiMessageDto {
  const richCards = extractRichCards(msg.metadata);
  return {
    id: msg.id,
    conversationId: msg.conversationId,
    role: msg.role,
    content: msg.content,
    ...(richCards ? { richCards } : {}),
    createdAt: msg.createdAt.toISOString(),
  };
}

export interface ProcessAiMessageInput {
  userId: string;
  conversationId?: string;
  channel?: ChatChannel;
  externalChatId?: string;
  message: string;
}

export type AiStreamEvent =
  | { type: "delta"; text: string }
  | { type: "done"; data: AiChatResponse }
  | { type: "error"; message: string };

/**
 * Service handling AI chat processing, SSE streaming, and conversation management.
 */
export class AiService {
  constructor(
    private readonly aiRepo: IAiRepository = aiRepository,
    private readonly guardrails: typeof aiGuardrails = aiGuardrails,
    private readonly llmClient: typeof openRouterClient = openRouterClient,
  ) {}
  async processMessage(params: ProcessAiMessageInput): Promise<AiChatResponse> {
    const channel = params.channel ?? ChatChannel.WEB;
    const trimmedMessage = params.message.trim();

    let conversation = null;

    if (params.conversationId) {
      conversation = await this.aiRepo.findConversationById(
        params.conversationId,
      );
      if (!conversation) {
        throw new ApiError(
          404,
          "Percakapan tidak ditemukan",
          "CONVERSATION_NOT_FOUND",
        );
      }
      if (conversation.userId !== params.userId) {
        throw new ApiError(403, "Forbidden", "FORBIDDEN");
      }
    } else if (channel === ChatChannel.WHATSAPP && params.externalChatId) {
      conversation = await this.aiRepo.findLatestWhatsAppConversation(
        params.userId,
        params.externalChatId,
      );
    }

    if (!conversation) {
      conversation = await this.aiRepo.createConversation({
        userId: params.userId,
        channel,
        externalChatId: params.externalChatId ?? null,
        title: trimmedMessage.slice(0, 60),
      });
    }

    // Save incoming user message
    await this.aiRepo.createMessage({
      conversationId: conversation.id,
      role: ChatMessageRole.USER,
      content: trimmedMessage,
    });

    // Layer 1 Guardrail: Pre-filter before calling OpenRouter
    const preFilter = await this.guardrails.checkPreFilter({
      userId: params.userId,
      channel,
      message: trimmedMessage,
    });

    if (preFilter.blocked) {
      const richCards: AiRichCard[] = [
        {
          type: "GUARDRAIL_BLOCK",
          category: preFilter.category,
          reason: preFilter.reason,
        },
      ];

      const savedAssistant = await this.aiRepo.createMessage({
        conversationId: conversation.id,
        role: ChatMessageRole.ASSISTANT,
        content: preFilter.replyText,
        metadata: { richCards } as unknown as Prisma.InputJsonValue,
      });

      await this.aiRepo.touchConversation(conversation.id);

      return {
        conversationId: conversation.id,
        message: mapMessageDto(savedAssistant),
        richCards,
        pendingPaymentBookingCode: null,
      };
    }

    // Load recent conversation history (last 14 messages, including the new user message)
    const recentMessages = await this.aiRepo.findRecentMessages(
      conversation.id,
      14,
    );

    const modelMessages: ModelMessage[] = recentMessages.map((m) => ({
      role: m.role === ChatMessageRole.USER ? "user" : "assistant",
      content: m.content,
    }));

    // Layer 2 Guardrail: System Prompt Enforcement + DB config
    const { modelName, reasoningEffort, systemPrompt } =
      await this.guardrails.loadSystemPromptAndModel();

    // Database-grounded tools
    const { tools, getArtifacts } = createAiTools({
      userId: params.userId,
      channel,
      userMessage: trimmedMessage,
    });

    const agentResult = await this.llmClient.runAgentText({
      model: modelName,
      reasoningEffort,
      system: systemPrompt,
      messages: modelMessages,
      tools,
      maxSteps: 4,
    });

    const { richCards, pendingPaymentBookingCode } = getArtifacts();
    const cleanedReply = sanitizePlainText(agentResult.text);
    const replyContent =
      cleanedReply ||
      "Maaf, saya belum bisa memproses permintaan Anda saat ini. Silakan coba lagi.";

    const savedAssistant = await this.aiRepo.createMessage({
      conversationId: conversation.id,
      role: ChatMessageRole.ASSISTANT,
      content: replyContent,
      ...(richCards.length > 0 || pendingPaymentBookingCode
        ? {
            metadata: {
              richCards,
              pendingPaymentBookingCode,
            } as unknown as Prisma.InputJsonValue,
          }
        : {}),
    });

    await this.aiRepo.touchConversation(conversation.id);

    return {
      conversationId: conversation.id,
      message: mapMessageDto(savedAssistant),
      richCards,
      pendingPaymentBookingCode,
    };
  }

  async streamMessage(
    params: ProcessAiMessageInput,
    onEvent: (event: AiStreamEvent) => Promise<void> | void,
  ): Promise<AiChatResponse> {
    const channel = params.channel ?? ChatChannel.WEB;
    const trimmedMessage = params.message.trim();

    if (!trimmedMessage) {
      throw new ApiError(400, "Pesan tidak boleh kosong", "EMPTY_MESSAGE");
    }

    let conversation = params.conversationId
      ? await this.aiRepo.findConversationById(params.conversationId)
      : null;

    if (params.conversationId && !conversation) {
      throw new ApiError(
        404,
        "Percakapan tidak ditemukan",
        "CONVERSATION_NOT_FOUND",
      );
    }

    if (conversation) {
      if (conversation.userId !== params.userId) {
        throw new ApiError(403, "Forbidden", "FORBIDDEN");
      }
    } else if (channel === ChatChannel.WHATSAPP && params.externalChatId) {
      conversation = await this.aiRepo.findLatestWhatsAppConversation(
        params.userId,
        params.externalChatId,
      );
    }

    if (!conversation) {
      conversation = await this.aiRepo.createConversation({
        userId: params.userId,
        channel,
        externalChatId: params.externalChatId ?? null,
        title: trimmedMessage.slice(0, 60),
      });
    }

    await this.aiRepo.createMessage({
      conversationId: conversation.id,
      role: ChatMessageRole.USER,
      content: trimmedMessage,
    });

    const preFilter = await this.guardrails.checkPreFilter({
      userId: params.userId,
      channel,
      message: trimmedMessage,
    });

    if (preFilter.blocked) {
      const richCards: AiRichCard[] = [
        {
          type: "GUARDRAIL_BLOCK",
          category: preFilter.category,
          reason: preFilter.reason,
        },
      ];

      const savedAssistant = await this.aiRepo.createMessage({
        conversationId: conversation.id,
        role: ChatMessageRole.ASSISTANT,
        content: preFilter.replyText,
        metadata: { richCards } as unknown as Prisma.InputJsonValue,
      });

      await this.aiRepo.touchConversation(conversation.id);

      const response: AiChatResponse = {
        conversationId: conversation.id,
        message: mapMessageDto(savedAssistant),
        richCards,
        pendingPaymentBookingCode: null,
      };

      await onEvent({ type: "delta", text: preFilter.replyText });
      await onEvent({ type: "done", data: response });
      return response;
    }

    const recentMessages = await this.aiRepo.findRecentMessages(
      conversation.id,
      14,
    );

    const modelMessages: ModelMessage[] = recentMessages.map((m) => ({
      role: m.role === ChatMessageRole.USER ? "user" : "assistant",
      content: m.content,
    }));

    const { modelName, reasoningEffort, systemPrompt } =
      await this.guardrails.loadSystemPromptAndModel();

    const { tools, getArtifacts } = createAiTools({
      userId: params.userId,
      channel,
      userMessage: trimmedMessage,
    });

    const streamResult = this.llmClient.streamAgentText({
      model: modelName,
      reasoningEffort,
      system: systemPrompt,
      messages: modelMessages,
      tools,
      maxSteps: 4,
    });

    let rawText = "";
    for await (const chunk of streamResult.textStream) {
      rawText += chunk;
      await onEvent({ type: "delta", text: chunk });
    }

    const { richCards, pendingPaymentBookingCode } = getArtifacts();
    const cleanedReply = sanitizePlainText(rawText);
    const replyContent =
      cleanedReply ||
      "Maaf, saya belum bisa memproses permintaan Anda saat ini. Silakan coba lagi.";

    const savedAssistant = await this.aiRepo.createMessage({
      conversationId: conversation.id,
      role: ChatMessageRole.ASSISTANT,
      content: replyContent,
      ...(richCards.length > 0 || pendingPaymentBookingCode
        ? {
            metadata: {
              richCards,
              pendingPaymentBookingCode,
            } as unknown as Prisma.InputJsonValue,
          }
        : {}),
    });

    await this.aiRepo.touchConversation(conversation.id);

    const response: AiChatResponse = {
      conversationId: conversation.id,
      message: mapMessageDto(savedAssistant),
      richCards,
      pendingPaymentBookingCode,
    };

    await onEvent({ type: "done", data: response });
    return response;
  }

  async listConversations(userId: string): Promise<AiConversationDto[]> {
    const conversations = await this.aiRepo.findUserConversations(userId);
    return conversations.map((c) => ({
      id: c.id,
      userId: c.userId,
      channel: c.channel,
      externalChatId: c.externalChatId,
      title: c.title,
      createdAt: c.createdAt.toISOString(),
      updatedAt: c.updatedAt.toISOString(),
    }));
  }

  async getConversationDetail(
    id: string,
    userId: string,
  ): Promise<AiConversationDto> {
    const conversation = await this.aiRepo.findConversationWithMessages(id);
    if (!conversation) {
      throw new ApiError(
        404,
        "Percakapan tidak ditemukan",
        "CONVERSATION_NOT_FOUND",
      );
    }

    if (conversation.userId !== userId) {
      throw new ApiError(403, "Forbidden", "FORBIDDEN");
    }

    return {
      id: conversation.id,
      userId: conversation.userId,
      channel: conversation.channel,
      externalChatId: conversation.externalChatId,
      title: conversation.title,
      createdAt: conversation.createdAt.toISOString(),
      updatedAt: conversation.updatedAt.toISOString(),
      messages: conversation.messages.map(mapMessageDto),
    };
  }

  async deleteConversation(id: string, userId: string): Promise<{ id: string }> {
    const conversation = await this.aiRepo.findConversationById(id);
    if (!conversation) {
      throw new ApiError(
        404,
        "Percakapan tidak ditemukan",
        "CONVERSATION_NOT_FOUND",
      );
    }

    if (conversation.userId !== userId) {
      throw new ApiError(403, "Forbidden", "FORBIDDEN");
    }

    await this.aiRepo.deleteConversation(id);
    return { id };
  }
}

export const aiService = new AiService();
