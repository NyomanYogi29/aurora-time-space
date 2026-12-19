import {
  ChatChannel,
  ChatMessageRole,
  type Prisma,
} from "@aurora/database";
import { BaseRepository } from "./base.repository";
import type { IAiRepository } from "./IAiRepository";

/**
 * Prisma-backed repository for AI conversations, messages, config, and guardrail logs.
 */
export class AiRepository extends BaseRepository implements IAiRepository {
  async getActiveAgentConfig() {
    return this.db.aiAgentConfig.findFirst({
      where: { isActive: true },
      orderBy: { updatedAt: "desc" },
    });
  }

  async createGuardrailLog(data: {
    userId?: string | null;
    channel: ChatChannel;
    userMessage: string;
    reason: string;
    category: string;
  }) {
    return this.db.aiGuardrailLog.create({
      data: {
        userId: data.userId ?? null,
        channel: data.channel,
        userMessage: data.userMessage,
        reason: data.reason,
        category: data.category,
      },
    });
  }

  async findTransactionUser(userId: string) {
    return this.db.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        phoneNumber: true,
      },
    });
  }

  async findConversationById(id: string) {
    return this.db.aiConversation.findUnique({
      where: { id },
    });
  }

  async findLatestWhatsAppConversation(userId: string, externalChatId: string) {
    return this.db.aiConversation.findFirst({
      where: {
        userId,
        channel: ChatChannel.WHATSAPP,
        externalChatId,
      },
      orderBy: { updatedAt: "desc" },
    });
  }

  async createConversation(data: {
    userId: string;
    channel: ChatChannel;
    externalChatId?: string | null;
    title?: string | null;
  }) {
    return this.db.aiConversation.create({
      data: {
        userId: data.userId,
        channel: data.channel,
        externalChatId: data.externalChatId ?? null,
        title: data.title ?? null,
      },
    });
  }

  async touchConversation(id: string) {
    return this.db.aiConversation.update({
      where: { id },
      data: { updatedAt: new Date() },
    });
  }

  async createMessage(data: {
    conversationId: string;
    role: ChatMessageRole;
    content: string;
    metadata?: Prisma.InputJsonValue;
  }) {
    return this.db.aiMessage.create({
      data: {
        conversationId: data.conversationId,
        role: data.role,
        content: data.content,
        ...(data.metadata !== undefined ? { metadata: data.metadata } : {}),
      },
    });
  }

  async findRecentMessages(conversationId: string, limit = 14) {
    const rows = await this.db.aiMessage.findMany({
      where: {
        conversationId,
        role: { in: [ChatMessageRole.USER, ChatMessageRole.ASSISTANT] },
      },
      orderBy: { createdAt: "desc" },
      take: limit,
    });

    return rows.reverse();
  }

  async findUserConversations(userId: string) {
    return this.db.aiConversation.findMany({
      where: { userId },
      orderBy: { updatedAt: "desc" },
    });
  }

  async findConversationWithMessages(id: string) {
    return this.db.aiConversation.findUnique({
      where: { id },
      include: {
        messages: {
          orderBy: { createdAt: "asc" },
        },
      },
    });
  }

  async deleteConversation(id: string) {
    return this.db.aiConversation.delete({
      where: { id },
    });
  }
}

export const aiRepository: IAiRepository = new AiRepository();
