import { randomBytes } from "node:crypto";

export interface TimeSlot {
  startTime: string;
  endTime: string;
}

const TIME_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/;

export function parseTimeToMinutes(time: string): number | null {
  const match = TIME_PATTERN.exec(time.trim());
  if (!match) return null;

  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  return hours * 60 + minutes;
}

export function formatMinutesToTime(totalMinutes: number): string {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

/**
 * Generates 1-hour operational slots between `openTime` and `closeTime`
 * (default `09:00` to `18:00`).
 */
export function generateOperationalSlots(
  openTime = "09:00",
  closeTime = "18:00",
): TimeSlot[] {
  const openMinutes = parseTimeToMinutes(openTime);
  const closeMinutes = parseTimeToMinutes(closeTime);

  if (openMinutes === null || closeMinutes === null || closeMinutes <= openMinutes) {
    return [];
  }

  const slots: TimeSlot[] = [];
  for (let current = openMinutes; current + 60 <= closeMinutes; current += 60) {
    slots.push({
      startTime: formatMinutesToTime(current),
      endTime: formatMinutesToTime(current + 60),
    });
  }

  return slots;
}

export function areSlotsContiguous(slots: TimeSlot[]): boolean {
  if (slots.length <= 1) return true;

  for (let i = 1; i < slots.length; i++) {
    const prev = slots[i - 1];
    const curr = slots[i];
    if (!prev || !curr || prev.endTime !== curr.startTime) {
      return false;
    }
  }

  return true;
}

export interface SlotValidationResult {
  valid: boolean;
  normalizedSlots: TimeSlot[];
  error?: string;
}

export function validateRequestedSlots(
  slots: TimeSlot[],
  openTime = "09:00",
  closeTime = "18:00",
  options?: { requireContiguous?: boolean },
): SlotValidationResult {
  if (slots.length === 0) {
    return {
      valid: false,
      normalizedSlots: [],
      error: "Minimal pilih 1 slot waktu.",
    };
  }

  const operationalSlots = generateOperationalSlots(openTime, closeTime);
  const operationalMap = new Map(
    operationalSlots.map((slot) => [`${slot.startTime}-${slot.endTime}`, slot]),
  );

  const seen = new Set<string>();
  const normalized: TimeSlot[] = [];

  for (const slot of slots) {
    const start = slot.startTime.trim();
    const end = slot.endTime.trim();
    const key = `${start}-${end}`;

    if (!operationalMap.has(key)) {
      return {
        valid: false,
        normalizedSlots: [],
        error: `Slot ${start} - ${end} di luar jam operasional (${openTime} - ${closeTime}) atau bukan kelipatan 1 jam.`,
      };
    }

    if (seen.has(key)) {
      return {
        valid: false,
        normalizedSlots: [],
        error: `Slot ${start} - ${end} duplikat.`,
      };
    }

    seen.add(key);
    normalized.push({ startTime: start, endTime: end });
  }

  normalized.sort((a, b) => a.startTime.localeCompare(b.startTime));

  if (options?.requireContiguous && !areSlotsContiguous(normalized)) {
    return {
      valid: false,
      normalizedSlots: [],
      error: "Slot waktu yang dipilih harus berurutan.",
    };
  }

  return {
    valid: true,
    normalizedSlots: normalized,
  };
}

const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

/**
 * Generates a unique-format booking code such as `ATS-20261212-7K9M`.
 */
export function generateBookingCode(date = new Date()): string {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");

  const bytes = randomBytes(4);
  let suffix = "";
  for (let i = 0; i < 4; i++) {
    const byte = bytes[i] ?? 0;
    suffix += CODE_ALPHABET[byte % CODE_ALPHABET.length];
  }

  return `ATS-${year}${month}${day}-${suffix}`;
}

/**
 * Checks whether two minute ranges `[aStart, aEnd)` and `[bStart, bEnd)` overlap.
 */
export function slotsOverlap(
  aStart: number,
  aEnd: number,
  bStart: number,
  bEnd: number,
): boolean {
  return aStart < bEnd && aEnd > bStart;
}
