import {
  ChatChannel,
  ChatMessageRole,
  prisma,
  type Prisma,
} from "@aurora/database";

export const aiRepository = {
  async getActiveAgentConfig() {
    return prisma.aiAgentConfig.findFirst({
      where: { isActive: true },
      orderBy: { updatedAt: "desc" },
    });
  },

  async createGuardrailLog(data: {
    userId?: string | null;
    channel: ChatChannel;
    userMessage: string;
    reason: string;
    category: string;
  }) {
    return prisma.aiGuardrailLog.create({
      data: {
        userId: data.userId ?? null,
        channel: data.channel,
        userMessage: data.userMessage,
        reason: data.reason,
        category: data.category,
      },
    });
  },

  async findTransactionUser(userId: string) {
    return prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        phoneNumber: true,
      },
    });
  },

  async findConversationById(id: string) {
    return prisma.aiConversation.findUnique({
      where: { id },
    });
  },

  async findLatestWhatsAppConversation(userId: string, externalChatId: string) {
    return prisma.aiConversation.findFirst({
      where: {
        userId,
        channel: ChatChannel.WHATSAPP,
        externalChatId,
      },
      orderBy: { updatedAt: "desc" },
    });
  },

  async createConversation(data: {
    userId: string;
    channel: ChatChannel;
    externalChatId?: string | null;
    title?: string | null;
  }) {
    return prisma.aiConversation.create({
      data: {
        userId: data.userId,
        channel: data.channel,
        externalChatId: data.externalChatId ?? null,
        title: data.title ?? null,
      },
    });
  },

  async touchConversation(id: string) {
    return prisma.aiConversation.update({
      where: { id },
      data: { updatedAt: new Date() },
    });
  },

  async createMessage(data: {
    conversationId: string;
    role: ChatMessageRole;
    content: string;
    metadata?: Prisma.InputJsonValue;
  }) {
    return prisma.aiMessage.create({
      data: {
        conversationId: data.conversationId,
        role: data.role,
        content: data.content,
        ...(data.metadata !== undefined ? { metadata: data.metadata } : {}),
      },
    });
  },

  async findRecentMessages(conversationId: string, limit = 14) {
    const rows = await prisma.aiMessage.findMany({
      where: {
        conversationId,
        role: { in: [ChatMessageRole.USER, ChatMessageRole.ASSISTANT] },
      },
      orderBy: { createdAt: "desc" },
      take: limit,
    });

    return rows.reverse();
  },

  async findUserConversations(userId: string) {
    return prisma.aiConversation.findMany({
      where: { userId },
      orderBy: { updatedAt: "desc" },
    });
  },

  async findConversationWithMessages(id: string) {
    return prisma.aiConversation.findUnique({
      where: { id },
      include: {
        messages: {
          orderBy: { createdAt: "asc" },
        },
      },
    });
  },

  async deleteConversation(id: string) {
    return prisma.aiConversation.delete({
      where: { id },
    });
  },
};
