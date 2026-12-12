export interface WhatsAppIncomingMessage {
  senderPhone: string;
  message: string;
  isGroup?: boolean;
  fromMe?: boolean;
  messageId?: string;
  timestamp?: string;
  rawPayload?: unknown;
}

export interface WhatsAppTokenInfoDto {
  valid: boolean;
  maskedPhoneNumber: string;
  expiresAt: string;
}

export interface LinkWhatsAppAccountRequest {
  token: string;
}

export interface LinkWhatsAppAccountResponse {
  phoneNumber: string;
  whatsappVerified: boolean;
}
