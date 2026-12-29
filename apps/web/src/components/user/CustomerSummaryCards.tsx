"use client";

import { useTranslations } from "next-intl";
import { Card } from "@aurora/ui/components/ui/card";

export type SummaryTabFilter = "CONFIRMED" | "PENDING_PAYMENT" | "HISTORY";

interface CustomerSummaryCardsProps {
  pendingCount: number;
  activeCount: number;
  completedCount: number;
  onSelectTab?: (tab: SummaryTabFilter) => void;
}

export function CustomerSummaryCards({
  pendingCount,
  activeCount,
  completedCount,
  onSelectTab,
}: CustomerSummaryCardsProps) {
  const t = useTranslations("userDashboard.summary");

  const cards: {
    label: string;
    value: number;
    tab: SummaryTabFilter;
  }[] = [
    {
      label: t("pending"),
      value: pendingCount,
      tab: "PENDING_PAYMENT",
    },
    {
      label: t("active"),
      value: activeCount,
      tab: "CONFIRMED",
    },
    {
      label: t("completed"),
      value: completedCount,
      tab: "HISTORY",
    },
  ];

  return (
    <section className="flex flex-wrap gap-6">
      {cards.map((card) => (
        <button
          key={card.tab}
          type="button"
          onClick={() => onSelectTab?.(card.tab)}
          className="group relative h-32 w-48 cursor-pointer rounded-lg text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 sm:h-36 sm:w-52"
        >
          <span
            aria-hidden="true"
            className="absolute inset-0 rounded-lg bg-primary"
          />
          <Card className="relative flex size-full flex-col justify-between border border-primary bg-white p-4 text-foreground transition-transform duration-200 ease-out group-hover:-translate-x-1 group-hover:-translate-y-1 group-active:translate-x-0 group-active:translate-y-0">
            <div className="text-sm font-medium leading-snug text-foreground">
              {card.label}
            </div>
            <div className="text-4xl font-bold font-mono-tabular text-foreground">
              {card.value}
            </div>
          </Card>
        </button>
      ))}
    </section>
  );
}
