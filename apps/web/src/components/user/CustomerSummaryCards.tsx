import { Card } from "@aurora/ui/components/ui/card";

interface CustomerSummaryCardsProps {
  pendingCount: number;
  activeCount: number;
  completedCount: number;
}

export function CustomerSummaryCards({
  pendingCount,
  activeCount,
  completedCount,
}: CustomerSummaryCardsProps) {
  const cards = [
    { label: "Menunggu Pembayaran", value: pendingCount },
    { label: "E-Ticket Siap Digunakan", value: activeCount },
    { label: "Riwayat Sesi Selesai", value: completedCount },
  ];

  return (
    <section className="flex flex-wrap gap-6">
      {cards.map((card) => (
        <Card
          key={card.label}
          className="flex h-32 sm:h-36 w-48 sm:w-52 flex-col justify-between border border-primary bg-white p-4 text-foreground"
        >
          <div className="text-sm font-medium leading-snug text-foreground">
            {card.label}
          </div>
          <div className="text-4xl font-bold font-mono-tabular text-foreground">
            {card.value}
          </div>
        </Card>
      ))}
    </section>
  );
}
