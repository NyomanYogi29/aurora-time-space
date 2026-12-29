"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { cn } from "@aurora/ui/lib/utils";
import { LOCALES, type Locale } from "@/i18n/config";
import { setUserLocale } from "@/i18n/locale";

interface LanguageSwitcherProps {
  className?: string;
  size?: "sm" | "default";
}

export function LanguageSwitcher({
  className,
  size = "default",
}: LanguageSwitcherProps) {
  const locale = useLocale() as Locale;
  const t = useTranslations("common");
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function handleChange(nextLocale: Locale) {
    if (nextLocale === locale || isPending) return;

    startTransition(async () => {
      await setUserLocale(nextLocale);
      router.refresh();
    });
  }

  return (
    <div
      role="group"
      aria-label={t("switchLanguage")}
      className={cn(
        "inline-flex items-center rounded-md border border-(--border-subtle) bg-(--bg-surface)/90 p-0.5 backdrop-blur-sm",
        isPending && "opacity-70",
        className,
      )}
    >
      {LOCALES.map((item) => {
        const active = item === locale;
        return (
          <button
            key={item}
            type="button"
            disabled={isPending}
            aria-pressed={active}
            onClick={() => handleChange(item)}
            className={cn(
              "cursor-pointer rounded-[4px] font-bold uppercase tracking-wide transition-colors disabled:cursor-wait",
              size === "sm" ? "px-2 py-1 text-[11px]" : "px-2.5 py-1 text-xs",
              active
                ? "bg-(--text-primary) text-white"
                : "text-(--text-secondary) hover:text-(--text-primary)",
            )}
          >
            {item.toUpperCase()}
          </button>
        );
      })}
    </div>
  );
}
