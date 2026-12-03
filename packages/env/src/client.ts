/**
 * Browser-safe environment variables for client bundles (no node:fs imports).
 * Next.js inlines NEXT_PUBLIC_* values at build/dev time.
 */
export const clientEnv = Object.freeze({
  NEXT_PUBLIC_API_URL:
    process.env.NEXT_PUBLIC_API_URL?.trim() || "http://localhost:3001",
});
