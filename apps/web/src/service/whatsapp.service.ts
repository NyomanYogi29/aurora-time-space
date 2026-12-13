import type {
  LinkWhatsAppAccountRequest,
  LinkWhatsAppAccountResponse,
  WhatsAppTokenInfoDto,
} from "@aurora/types";
import { api } from "@/lib/axios";

export const whatsappService = {
  async getTokenInfo(token: string): Promise<WhatsAppTokenInfoDto> {
    const res = await api.get<WhatsAppTokenInfoDto>(
      `/api/whatsapp/token/${encodeURIComponent(token)}`,
    );
    return res.data;
  },

  async linkAccount(
    payload: LinkWhatsAppAccountRequest,
  ): Promise<LinkWhatsAppAccountResponse> {
    const res = await api.post<LinkWhatsAppAccountResponse>(
      "/api/whatsapp/link-account",
      payload,
    );
    return res.data;
  },
};
