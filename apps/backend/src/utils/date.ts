import { ApiError } from "../lib/errors";

export function parseDateOnlyUtc(dateStr: string): Date {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr);
  if (!match) {
    throw new ApiError(400, "Format tanggal harus YYYY-MM-DD", "INVALID_DATE");
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const parsed = new Date(Date.UTC(year, month - 1, day));

  if (
    parsed.getUTCFullYear() !== year ||
    parsed.getUTCMonth() + 1 !== month ||
    parsed.getUTCDate() !== day
  ) {
    throw new ApiError(400, "Tanggal tidak valid", "INVALID_DATE");
  }

  return parsed;
}

/**
 * Formats a Date into a UTC `YYYY-MM-DD` string.
 */
export function formatDateOnly(date: Date): string {
  return date.toISOString().slice(0, 10);
}
