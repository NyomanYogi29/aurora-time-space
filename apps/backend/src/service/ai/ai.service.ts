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

export const aiService = {
  async processMessage(params: {
    userId: string;
    conversationId?: string;
    channel?: ChatChannel;
    externalChatId?: string;
    message: string;
  }): Promise<AiChatResponse> {
    const channel = params.channel ?? ChatChannel.WEB;
    const trimmedMessage = params.message.trim();

    let conversation = null;

    if (params.conversationId) {
      conversation = await aiRepository.findConversationById(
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
      conversation = await aiRepository.findLatestWhatsAppConversation(
        params.userId,
        params.externalChatId,
      );
    }

    if (!conversation) {
      conversation = await aiRepository.createConversation({
        userId: params.userId,
        channel,
        externalChatId: params.externalChatId ?? null,
        title: trimmedMessage.slice(0, 60),
      });
    }

    // Save incoming user message
    await aiRepository.createMessage({
      conversationId: conversation.id,
      role: ChatMessageRole.USER,
      content: trimmedMessage,
    });

    // Layer 1 Guardrail: Pre-filter before calling OpenRouter
    const preFilter = await aiGuardrails.checkPreFilter({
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

      const savedAssistant = await aiRepository.createMessage({
        conversationId: conversation.id,
        role: ChatMessageRole.ASSISTANT,
        content: preFilter.replyText,
        metadata: { richCards } as unknown as Prisma.InputJsonValue,
      });

      await aiRepository.touchConversation(conversation.id);

      return {
        conversationId: conversation.id,
        message: mapMessageDto(savedAssistant),
        richCards,
        pendingPaymentBookingCode: null,
      };
    }

    // Load recent conversation history (last 14 messages, including the new user message)
    const recentMessages = await aiRepository.findRecentMessages(
      conversation.id,
      14,
    );

    const modelMessages: ModelMessage[] = recentMessages.map((m) => ({
      role: m.role === ChatMessageRole.USER ? "user" : "assistant",
      content: m.content,
    }));

    // Layer 2 Guardrail: System Prompt Enforcement + DB config
    const { modelName, systemPrompt } =
      await aiGuardrails.loadSystemPromptAndModel();

    // Database-grounded tools
    const { tools, getArtifacts } = createAiTools({
      userId: params.userId,
      channel,
      userMessage: trimmedMessage,
    });

    const agentResult = await openRouterClient.runAgentText({
      model: modelName,
      system: systemPrompt,
      messages: modelMessages,
      tools,
      maxSteps: 4,
    });

    const { richCards, pendingPaymentBookingCode } = getArtifacts();
    const replyContent =
      agentResult.text.trim() ||
      "Maaf, saya belum bisa memproses permintaan Anda saat ini. Silakan coba lagi.";

    const savedAssistant = await aiRepository.createMessage({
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

    await aiRepository.touchConversation(conversation.id);

    return {
      conversationId: conversation.id,
      message: mapMessageDto(savedAssistant),
      richCards,
      pendingPaymentBookingCode,
    };
  },

  async listConversations(userId: string): Promise<AiConversationDto[]> {
    const conversations = await aiRepository.findUserConversations(userId);
    return conversations.map((c) => ({
      id: c.id,
      userId: c.userId,
      channel: c.channel,
      externalChatId: c.externalChatId,
      title: c.title,
      createdAt: c.createdAt.toISOString(),
      updatedAt: c.updatedAt.toISOString(),
    }));
  },

  async getConversationDetail(
    id: string,
    userId: string,
  ): Promise<AiConversationDto> {
    const conversation = await aiRepository.findConversationWithMessages(id);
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
  },

  async deleteConversation(id: string, userId: string): Promise<{ id: string }> {
    const conversation = await aiRepository.findConversationById(id);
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

    await aiRepository.deleteConversation(id);
    return { id };
  },
};
