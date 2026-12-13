import type { ChatChannel, ChatMessageRole } from "./common";
import type { ETicketDto } from "./bookings";
import type { SpaceSummaryDto } from "./spaces";

export interface AiChatRequest {
  conversationId?: string;
  message: string;
}

export type AiRichCard =
  | {
      type: "SPACE_RECOMMENDATION";
      spaces: SpaceSummaryDto[];
    }
  | {
      type: "PAYMENT_LINK";
      bookingCode: string;
      spaceName: string;
      bookingDate: string;
      slots: string[];
      grandTotal: number;
      lockedUntil: string;
      paymentUrl: string;
      snapToken: string | null;
    }
  | {
      type: "ETICKET_CONFIRMED";
      eTicket: ETicketDto;
    }
  | {
      type: "GUARDRAIL_BLOCK";
      category: string;
      reason: string;
    };

export interface AiMessageDto {
  id: string;
  conversationId: string;
  role: ChatMessageRole;
  content: string;
  richCards?: AiRichCard[];
  createdAt: string;
}

export interface AiChatResponse {
  conversationId: string;
  message: AiMessageDto;
  richCards: AiRichCard[];
  pendingPaymentBookingCode: string | null;
}

export interface AiConversationDto {
  id: string;
  userId: string;
  channel: ChatChannel;
  externalChatId: string | null;
  title: string | null;
  createdAt: string;
  updatedAt: string;
  messages?: AiMessageDto[];
}

export type AiReasoningEffort =
  | "none"
  | "minimal"
  | "low"
  | "medium"
  | "high"
  | "xhigh";

export interface AiConfigDto {
  id: string;
  name: string;
  avatarUrl: string | null;
  persona: string;
  systemPrompt: string;
  welcomeMessage: string;
  modelName: string;
  reasoningEffort: AiReasoningEffort;
  isActive: boolean;
  updatedAt: string;
}

export type UpdateAiConfigRequest = Partial<
  Omit<AiConfigDto, "id" | "updatedAt">
>;

export interface AiGuardrailLogDto {
  id: string;
  userId: string | null;
  userEmail?: string | null;
  channel: ChatChannel;
  userMessage: string;
  reason: string;
  category: string;
  createdAt: string;
}
