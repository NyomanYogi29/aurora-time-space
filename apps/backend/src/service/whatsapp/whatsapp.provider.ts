import { timingSafeEqual } from "node:crypto";
import { env } from "@aurora/env";
import type { WhatsAppIncomingMessage } from "@aurora/types";

export interface WhatsAppSendResult {
  success: boolean;
  messageId?: string;
  raw?: unknown;
}

export interface WhatsAppProvider {
  readonly name: string;
  sendText(phone: string, message: string): Promise<WhatsAppSendResult>;
  verifyWebhook(req: Request): Promise<boolean> | boolean;
  parseIncoming(payload: unknown): WhatsAppIncomingMessage | null;
}

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) {
    return false;
  }
  return timingSafeEqual(bufA, bufB);
}

/**
 * Shared webhook secret verification against `WHATSAPP_WEBHOOK_SECRET`.
 * Checks `x-webhook-secret`, `x-api-key`, `x-fonnte-signature`, and `Authorization: Bearer <token>`.
 */
export function verifyWebhookSecret(req: Request): boolean {
  const secret = env.WHATSAPP_WEBHOOK_SECRET;
  if (!secret) {
    return env.NODE_ENV !== "production";
  }

  const headerCandidates = [
    req.headers.get("x-webhook-secret"),
    req.headers.get("x-api-key"),
    req.headers.get("x-fonnte-signature"),
    req.headers.get("x-hub-signature"),
  ];

  const authHeader = req.headers.get("authorization");
  if (authHeader?.toLowerCase().startsWith("bearer ")) {
    headerCandidates.push(authHeader.slice(7).trim());
  }

  return headerCandidates.some(
    (candidate) =>
      typeof candidate === "string" &&
      candidate.trim().length > 0 &&
      safeEqual(candidate.trim(), secret),
  );
}

export function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return null;
  }
  return value as Record<string, unknown>;
}

export function asString(value: unknown): string {
  return typeof value === "string" ? value : "";
}

export function asBoolean(value: unknown): boolean {
  if (typeof value === "boolean") {
    return value;
  }
  if (typeof value === "string") {
    return value.toLowerCase() === "true" || value === "1";
  }
  if (typeof value === "number") {
    return value === 1;
  }
  return false;
}
