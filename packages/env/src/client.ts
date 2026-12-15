/**
 * Browser-safe environment variables for client bundles (no node:fs imports).
 * Next.js inlines NEXT_PUBLIC_* values at build/dev time.
 */
export const clientEnv = Object.freeze({
  NEXT_PUBLIC_API_URL:
    process.env.NEXT_PUBLIC_API_URL?.trim() || "http://localhost:3001",
  NEXT_PUBLIC_SITE_URL:
    process.env.NEXT_PUBLIC_SITE_URL?.trim() || "http://localhost:3000",
  NEXT_PUBLIC_MIDTRANS_CLIENT_KEY:
    process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY?.trim() || "",
  NEXT_PUBLIC_WHATSAPP_BOT_NUMBER:
    process.env.NEXT_PUBLIC_WHATSAPP_BOT_NUMBER?.trim() || "",
  NEXT_PUBLIC_DEMO_MODE:
    process.env.NEXT_PUBLIC_DEMO_MODE?.trim().toLowerCase() === "true",
});
