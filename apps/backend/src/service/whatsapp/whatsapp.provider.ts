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
 * Extract webhook secret candidates from standard headers and query parameters.
 */
export function extractWebhookSecretCandidates(req: Request): string[] {
  const candidates: Array<string | null> = [
    req.headers.get("x-webhook-secret"),
    req.headers.get("x-api-key"),
    req.headers.get("x-fonnte-signature"),
    req.headers.get("x-hub-signature"),
  ];

  const authHeader = req.headers.get("authorization");
  if (authHeader?.toLowerCase().startsWith("bearer ")) {
    candidates.push(authHeader.slice(7).trim());
  }

  try {
    const url = new URL(req.url);
    candidates.push(
      url.searchParams.get("secret"),
      url.searchParams.get("token"),
      url.searchParams.get("webhook_secret"),
    );
  } catch {
    // Ignore malformed URL
  }

  return candidates
    .filter((c): c is string => typeof c === "string" && c.trim().length > 0)
    .map((c) => c.trim());
}

/**
 * Shared webhook secret verification against `WHATSAPP_WEBHOOK_SECRET`.
 * Checks `x-webhook-secret`, `x-api-key`, `x-fonnte-signature`, `Authorization: Bearer <token>`,
 * and `?secret=` / `?token=` / `?webhook_secret=` query parameters.
 */
export function verifyWebhookSecret(req: Request): boolean {
  const secret = env.WHATSAPP_WEBHOOK_SECRET;
  if (!secret) {
    return env.NODE_ENV !== "production";
  }

  const candidates = extractWebhookSecretCandidates(req);
  return candidates.some((candidate) => safeEqual(candidate, secret));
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
