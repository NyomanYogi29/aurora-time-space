/**
 * Normalize Indonesian phone numbers to international `628xx...` format without `+`.
 * Handles WhatsApp JIDs (e.g. `628123456789@s.whatsapp.net` or `628123456789:1@c.us`),
 * `08xx`, `+628xx`, `6208xx`, and `8xx` formats.
 * Returns an empty string if the input cannot be normalized to a valid phone number.
 */
export function normalizeIndonesianPhone(rawPhone: string): string {
  if (!rawPhone || typeof rawPhone !== "string") {
    return "";
  }

  // Strip WhatsApp JID suffix (`@s.whatsapp.net`, `@c.us`, etc.) and device suffix (`:12`)
  const withoutJid = rawPhone.split("@")[0]?.split(":")[0] ?? "";
  const digits = withoutJid.replace(/\D/g, "");

  if (!digits) {
    return "";
  }

  let normalized = digits;

  if (normalized.startsWith("0")) {
    normalized = `62${normalized.slice(1)}`;
  } else if (normalized.startsWith("620")) {
    normalized = `62${normalized.slice(3)}`;
  } else if (normalized.startsWith("8") && normalized.length >= 9) {
    normalized = `62${normalized}`;
  }

  // Basic sanity check: Indonesian numbers in 62... format are typically 10–15 digits
  if (!normalized.startsWith("62") || normalized.length < 10 || normalized.length > 15) {
    return "";
  }

  return normalized;
}

/**
 * Mask a normalized phone number for safe display (e.g. `62812****6789`).
 */
export function maskPhoneNumber(phone: string): string {
  const normalized = normalizeIndonesianPhone(phone) || phone.replace(/\D/g, "");
  if (normalized.length <= 6) {
    return normalized;
  }
  const prefix = normalized.slice(0, 5);
  const suffix = normalized.slice(-4);
  const maskedLen = Math.max(2, normalized.length - 9);
  return `${prefix}${"*".repeat(maskedLen)}${suffix}`;
}
