import type { Locale } from "@/i18n/config";

function toIntlLocale(locale: Locale | string): string {
  return locale === "en" ? "en-US" : "id-ID";
}

export function formatCurrencyRp(
  amount: number,
  locale: Locale | string = "id",
): string {
  const formatted = new Intl.NumberFormat(toIntlLocale(locale), {
    maximumFractionDigits: 0,
  }).format(amount);
  return `Rp ${formatted}`;
}

export function formatLocalizedDate(
  value: Date | string | number,
  locale: Locale | string = "id",
  options: Intl.DateTimeFormatOptions = {
    day: "numeric",
    month: "short",
    year: "numeric",
  },
): string {
  const date = value instanceof Date ? value : new Date(value);
  return new Intl.DateTimeFormat(toIntlLocale(locale), options).format(date);
}
