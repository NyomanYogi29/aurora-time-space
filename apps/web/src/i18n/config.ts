export const LOCALES = ["id", "en"] as const;

export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = "id";

export const LOCALE_COOKIE_NAME = "NEXT_LOCALE";

export function isValidLocale(value: string | undefined | null): value is Locale {
  return value === "id" || value === "en";
}

export function resolveLocaleFromAcceptLanguage(
  acceptLanguage: string | null | undefined,
): Locale {
  if (!acceptLanguage) return DEFAULT_LOCALE;

  const preferred = acceptLanguage
    .split(",")
    .map((part) => part.trim().split(";")[0]?.toLowerCase() ?? "")
    .find(Boolean);

  if (!preferred) return DEFAULT_LOCALE;
  if (preferred.startsWith("id")) return "id";
  return "en";
}
