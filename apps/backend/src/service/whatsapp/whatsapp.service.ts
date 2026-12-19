import { randomBytes } from "node:crypto";
import { ChatChannel, prisma } from "@aurora/database";
import { env } from "@aurora/env";
import type {
  AiChatResponse,
  LinkWhatsAppAccountResponse,
  WhatsAppTokenInfoDto,
} from "@aurora/types";
import { ApiError } from "../../lib/errors";
import { logger } from "../../lib/logger";
import type { IWhatsAppRepository } from "../../repository/IWhatsAppRepository";
import { whatsappRepository } from "../../repository/whatsapp.repository";
import { maskPhoneNumber, normalizeIndonesianPhone } from "../../utils/phone";
import type { IAiService } from "../ai/IAiService";
import { aiService } from "../ai/ai.service";
import { whatsappAdapter } from "./whatsapp.adapter";

const REGISTRATION_TOKEN_TTL_MS = 30 * 60 * 1000;

function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Convert common Markdown formatting to WhatsApp-friendly formatting
 * and append structured payment / recommendation details when missing from text.
 */
export function formatAiReplyForWhatsApp(response: AiChatResponse): string {
  // Convert **bold** -> *bold* for WhatsApp
  let text = response.message.content.trim().replace(/\*\*(.+?)\*\*/g, "*$1*");

  const extraSections: string[] = [];

  for (const card of response.richCards) {
    if (card.type === "PAYMENT_LINK") {
      // Ensure Midtrans payment link is always directly accessible in WA chat
      if (!text.includes(card.paymentUrl)) {
        const slotsText = card.slots.join(", ");
        const expiryText = new Date(card.lockedUntil).toLocaleTimeString(
          "id-ID",
          {
            hour: "2-digit",
            minute: "2-digit",
            timeZone: "Asia/Jakarta",
          },
        );
        extraSections.push(
          [
            `*Ringkasan Pembayaran (${card.bookingCode})*`,
            `• Ruang: ${card.spaceName}`,
            `• Tanggal: ${card.bookingDate}`,
            `• Jam: ${slotsText}`,
            `• Total: ${formatRupiah(card.grandTotal)}`,
            `• Batas bayar: ${expiryText} WIB`,
            `• Link Bayar (Midtrans): ${card.paymentUrl}`,
          ].join("\n"),
        );
      }
    }
  }

  if (extraSections.length > 0) {
    text = `${text}\n\n${extraSections.join("\n\n")}`;
  }

  return text;
}

export interface WhatsAppWebhookResult {
  processed: boolean;
  ignored?: boolean;
  reason?: string;
  action?: "registration_required" | "ai_replied";
  phoneNumber?: string;
  conversationId?: string;
}

/**
 * Service handling WhatsApp webhooks, registration tokens, and account linking.
 */
export class WhatsAppService {
  constructor(
    private readonly waRepo: IWhatsAppRepository = whatsappRepository,
    private readonly aiOverride?: IAiService,
    private readonly adapter: typeof whatsappAdapter = whatsappAdapter,
    private readonly db: typeof prisma = prisma,
  ) {}

  private get ai(): IAiService {
    return this.aiOverride ?? aiService;
  }
  async handleIncomingWebhook(
    req: Request,
    rawPayload: unknown,
  ): Promise<WhatsAppWebhookResult> {
    const isVerified = await this.adapter.verifyWebhook(req);
    if (!isVerified) {
      throw new ApiError(401, "Invalid webhook secret", "UNAUTHORIZED");
    }

    const parsed = this.adapter.parseIncoming(rawPayload);
    if (!parsed) {
      return {
        processed: false,
        ignored: true,
        reason: "unrecognized_or_non_message_payload",
      };
    }

    if (parsed.fromMe) {
      return {
        processed: false,
        ignored: true,
        reason: "from_me",
      };
    }

    if (parsed.isGroup) {
      return {
        processed: false,
        ignored: true,
        reason: "group_message",
      };
    }

    const messageText = parsed.message.trim();
    if (!messageText) {
      return {
        processed: false,
        ignored: true,
        reason: "empty_message",
      };
    }

    const normalizedPhone = normalizeIndonesianPhone(parsed.senderPhone);
    if (!normalizedPhone) {
      return {
        processed: false,
        ignored: true,
        reason: "invalid_phone",
      };
    }

    const botPhone = normalizeIndonesianPhone(env.WHATSAPP_BOT_NUMBER);
    if (botPhone && normalizedPhone === botPhone) {
      return {
        processed: false,
        ignored: true,
        reason: "from_bot_number",
      };
    }

    // No-LLM Registration Gate
    const user =
      await this.waRepo.findUserByPhoneNumber(normalizedPhone);

    if (!user) {
      const token = randomBytes(24).toString("hex");
      const expiresAt = new Date(Date.now() + REGISTRATION_TOKEN_TTL_MS);

      await this.waRepo.createRegistrationToken({
        phoneNumber: normalizedPhone,
        token,
        expiresAt,
      });

      const primaryCorsOrigin = env.CORS_ORIGIN.split(",")[0]?.trim() || "";
      const baseUrl = (
        env.NEXT_PUBLIC_SITE_URL !== "http://localhost:3000"
          ? env.NEXT_PUBLIC_SITE_URL
          : primaryCorsOrigin || env.NEXT_PUBLIC_SITE_URL
      ).replace(/\/+$/, "");
      const registrationUrl = `${baseUrl}/register?wa_token=${token}`;

      const welcomeMessage = [
        "Halo! Selamat datang di *Aurora Time Space*.",
        "Nomor WhatsApp Anda belum terhubung dengan akun Aurora.",
        "",
        "Silakan daftar atau hubungkan akun Anda melalui tautan berikut (berlaku 30 menit):",
        registrationUrl,
        "",
        "Setelah terhubung, Anda bisa langsung mencari ruangan, cek jadwal kosong, dan melakukan booking lewat chat WhatsApp ini.",
      ].join("\n");

      await this.adapter.sendText(normalizedPhone, welcomeMessage);

      return {
        processed: true,
        action: "registration_required",
        phoneNumber: normalizedPhone,
      };
    }

    const aiResponse = await this.ai.processMessage({
      userId: user.id,
      channel: ChatChannel.WHATSAPP,
      externalChatId: normalizedPhone,
      message: messageText,
    });

    const replyText = formatAiReplyForWhatsApp(aiResponse);
    await this.adapter.sendText(normalizedPhone, replyText);

    return {
      processed: true,
      action: "ai_replied",
      phoneNumber: normalizedPhone,
      conversationId: aiResponse.conversationId,
    };
  }

  async getRegistrationTokenInfo(
    token: string,
  ): Promise<WhatsAppTokenInfoDto> {
    const record = await this.waRepo.findRegistrationToken(token);
    if (!record) {
      throw new ApiError(
        404,
        "Token WhatsApp tidak ditemukan",
        "WA_TOKEN_NOT_FOUND",
      );
    }

    if (record.usedAt) {
      throw new ApiError(
        400,
        "Token WhatsApp sudah digunakan",
        "WA_TOKEN_USED",
      );
    }

    if (record.expiresAt <= new Date()) {
      throw new ApiError(
        400,
        "Token WhatsApp sudah kedaluwarsa. Silakan kirim pesan lagi ke WhatsApp kami untuk mendapatkan tautan baru.",
        "WA_TOKEN_EXPIRED",
      );
    }

    return {
      valid: true,
      maskedPhoneNumber: maskPhoneNumber(record.phoneNumber),
      expiresAt: record.expiresAt.toISOString(),
    };
  }

  async linkAccount(
    userId: string,
    token: string,
  ): Promise<LinkWhatsAppAccountResponse> {
    const linked = await this.db.$transaction(async (tx) => {
      const record = await this.waRepo.findRegistrationToken(token, tx);
      if (!record) {
        throw new ApiError(
          404,
          "Token WhatsApp tidak ditemukan",
          "WA_TOKEN_NOT_FOUND",
        );
      }

      if (record.usedAt) {
        throw new ApiError(
          400,
          "Token WhatsApp sudah digunakan",
          "WA_TOKEN_USED",
        );
      }

      if (record.expiresAt <= new Date()) {
        throw new ApiError(
          400,
          "Token WhatsApp sudah kedaluwarsa. Silakan kirim pesan lagi ke WhatsApp kami untuk mendapatkan tautan baru.",
          "WA_TOKEN_EXPIRED",
        );
      }

      const existingOwner = await this.waRepo.findUserByPhoneNumber(
        record.phoneNumber,
        tx,
      );
      if (existingOwner && existingOwner.id !== userId) {
        throw new ApiError(
          409,
          "Nomor WhatsApp ini sudah terhubung dengan akun lain.",
          "WA_PHONE_ALREADY_LINKED",
        );
      }

      const consumed = await this.waRepo.markRegistrationTokenUsed(
        record.id,
        new Date(),
        tx,
      );
      if (consumed.count === 0) {
        throw new ApiError(
          400,
          "Token WhatsApp sudah digunakan",
          "WA_TOKEN_USED",
        );
      }

      return this.waRepo.linkUserWhatsApp(
        userId,
        record.phoneNumber,
        tx,
      );
    });

    const phoneNumber = linked.phoneNumber ?? "";
    if (phoneNumber) {
      const welcomeMessage = [
        `Halo ${linked.name}!`,
        "Akun Aurora Time Space Anda berhasil terhubung dengan *Aura AI* di WhatsApp.",
        "",
        "Sekarang Anda bisa langsung chat di sini untuk:",
        "• Mencari ruangan & cek ketersediaan jadwal",
        "• Melakukan booking & mendapatkan link pembayaran Midtrans",
        "• Menerima E-Ticket langsung setelah pembayaran lunas",
      ].join("\n");

      try {
        await this.adapter.sendText(phoneNumber, welcomeMessage);
      } catch (err) {
        logger.error(
          { err, userId },
          "Failed to send WhatsApp welcome message after linking account",
        );
      }
    }

    return {
      phoneNumber,
      whatsappVerified: linked.whatsappVerified,
    };
  }
}

export const whatsappService = new WhatsAppService();
