import type {
  AiChatResponse,
  AiMessageDto,
  ETicketDto,
} from "@aurora/types";
import { create } from "zustand";
import { ApiClientError } from "@/lib/errors";
import { aiService } from "@/service/ai.service";

interface ChatStoreState {
  isOpen: boolean;
  conversationId: string | null;
  messages: AiMessageDto[];
  isSending: boolean;
  watchingBookingCode: string | null;
  error: string | null;
  openChat: () => void;
  closeChat: () => void;
  toggleChat: () => void;
  sendMessage: (message: string) => Promise<AiChatResponse | null>;
  loadConversation: (conversationId: string) => Promise<void>;
  markBookingConfirmedInChat: (eTicket: ETicketDto) => void;
  resetChat: () => void;
}

export const useChatStore = create<ChatStoreState>((set, get) => ({
  isOpen: false,
  conversationId: null,
  messages: [],
  isSending: false,
  watchingBookingCode: null,
  error: null,

  openChat: () => set({ isOpen: true }),
  closeChat: () => set({ isOpen: false }),
  toggleChat: () => set((state) => ({ isOpen: !state.isOpen })),

  sendMessage: async (rawMessage) => {
    const message = rawMessage.trim();
    if (!message || get().isSending) {
      return null;
    }

    const currentConversationId = get().conversationId;
    const optimisticUserId = `temp-user-${Date.now()}`;
    const streamingAssistantId = `temp-ai-${Date.now()}`;

    const optimisticUserMessage: AiMessageDto = {
      id: optimisticUserId,
      conversationId: currentConversationId ?? "pending",
      role: "USER",
      content: message,
      createdAt: new Date().toISOString(),
    };

    const streamingAssistantMessage: AiMessageDto = {
      id: streamingAssistantId,
      conversationId: currentConversationId ?? "pending",
      role: "ASSISTANT",
      content: "",
      createdAt: new Date().toISOString(),
    };

    set((state) => ({
      isSending: true,
      error: null,
      messages: [
        ...state.messages,
        optimisticUserMessage,
        streamingAssistantMessage,
      ],
    }));

    try {
      const data = await aiService.sendChatStream(
        {
          ...(currentConversationId
            ? { conversationId: currentConversationId }
            : {}),
          message,
        },
        {
          onDelta: (chunk) => {
            set((state) => ({
              messages: state.messages.map((msg) =>
                msg.id === streamingAssistantId
                  ? {
                      ...msg,
                      content: (msg.content + chunk).replace(/\*\*/g, ""),
                    }
                  : msg,
              ),
            }));
          },
          onDone: (finalData) => {
            const finalizedAssistant: AiMessageDto = {
              ...finalData.message,
              richCards: finalData.message.richCards ?? finalData.richCards,
            };

            set((state) => ({
              conversationId: finalData.conversationId,
              isSending: false,
              watchingBookingCode:
                finalData.pendingPaymentBookingCode ??
                state.watchingBookingCode,
              messages: state.messages.map((msg) => {
                if (msg.id === optimisticUserId) {
                  return { ...msg, conversationId: finalData.conversationId };
                }
                if (msg.id === streamingAssistantId) {
                  return finalizedAssistant;
                }
                return msg;
              }),
            }));
          },
        },
      );

      set({ isSending: false });
      return data;
    } catch (err) {
      const errorMessage =
        err instanceof ApiClientError
          ? err.message
          : "Gagal mengirim pesan ke Aura AI.";

      set((state) => ({
        isSending: false,
        error: errorMessage,
        messages: state.messages.filter(
          (msg) =>
            msg.id !== optimisticUserId && msg.id !== streamingAssistantId,
        ),
      }));

      return null;
    }
  },

  loadConversation: async (conversationId) => {
    set({ error: null });
    try {
      const conversation = await aiService.getConversationDetail(conversationId);
      const messages = conversation.messages ?? [];

      const confirmedCodes = new Set<string>();
      let latestPendingCode: string | null = null;

      for (const msg of messages) {
        for (const card of msg.richCards ?? []) {
          if (card.type === "ETICKET_CONFIRMED") {
            confirmedCodes.add(card.eTicket.bookingCode);
          } else if (card.type === "PAYMENT_LINK") {
            latestPendingCode = card.bookingCode;
          }
        }
      }

      const watchingBookingCode =
        latestPendingCode && !confirmedCodes.has(latestPendingCode)
          ? latestPendingCode
          : null;

      set({
        conversationId: conversation.id,
        messages,
        watchingBookingCode,
      });
    } catch (err) {
      const errorMessage =
        err instanceof ApiClientError
          ? err.message
          : "Gagal memuat riwayat percakapan.";
      set({ error: errorMessage });
    }
  },

  markBookingConfirmedInChat: (eTicket) =>
    set((state) => {
      const alreadyShown = state.messages.some((msg) =>
        msg.richCards?.some(
          (card) =>
            card.type === "ETICKET_CONFIRMED" &&
            card.eTicket.bookingCode === eTicket.bookingCode,
        ),
      );

      const nextWatching =
        state.watchingBookingCode === eTicket.bookingCode
          ? null
          : state.watchingBookingCode;

      if (alreadyShown) {
        return { watchingBookingCode: nextWatching };
      }

      const confirmedMessage: AiMessageDto = {
        id: `eticket-${eTicket.bookingCode}-${Date.now()}`,
        conversationId: state.conversationId ?? "local",
        role: "ASSISTANT",
        content: `Pembayaran untuk kode booking ${eTicket.bookingCode} telah berhasil dikonfirmasi! Berikut E-Ticket Anda.`,
        richCards: [
          {
            type: "ETICKET_CONFIRMED",
            eTicket,
          },
        ],
        createdAt: new Date().toISOString(),
      };

      return {
        watchingBookingCode: nextWatching,
        messages: [...state.messages, confirmedMessage],
      };
    }),

  resetChat: () =>
    set({
      conversationId: null,
      messages: [],
      isSending: false,
      watchingBookingCode: null,
      error: null,
    }),
}));
