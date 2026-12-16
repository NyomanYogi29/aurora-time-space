export interface WhatsAppUserRecord {
  id: string;
  name: string;
  email: string;
  phoneNumber: string | null;
  whatsappVerified: boolean;
}

export interface LinkedWhatsAppUserRecord {
  id: string;
  name: string;
  phoneNumber: string | null;
  whatsappVerified: boolean;
}

export interface CreateWhatsAppRegistrationTokenData {
  phoneNumber: string;
  token: string;
  expiresAt: Date;
}
