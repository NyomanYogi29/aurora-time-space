import type { SpaceCategory } from "@aurora/types";

export const CATEGORY_LABELS: Record<SpaceCategory, string> = {
  MEETING_ROOM: "Meeting Room",
  COWORKING_SPACE: "Coworking Space",
  MUSIC_STUDIO: "Music Studio",
};

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDateId(dateInput: string | Date): string {
  const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  if (Number.isNaN(date.getTime())) return String(dateInput);
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}
