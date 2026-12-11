import { Card } from '@aurora/ui/components/ui/card';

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
  return (
    <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <Card
        className={`p-5 ${
          pendingCount > 0
            ? 'border-2 border-(--text-primary)'
            : 'bg-(--bg-subtle)/50'
        }`}
      >
        <div className="text-xs font-semibold text-(--text-primary)">
          Menunggu Pembayaran
        </div>
        <div className="text-2xl font-bold font-mono-tabular text-(--text-primary) mt-1">
          {pendingCount}{' '}
          <span className="text-xs font-normal text-(--text-muted)">
            pesanan
          </span>
        </div>
      </Card>

      <Card className="p-5 bg-(--bg-subtle)/50">
        <div className="text-xs text-(--text-muted)">
          E-Ticket Siap Digunakan
        </div>
        <div className="text-2xl font-bold font-mono-tabular text-(--text-primary) mt-1">
          {activeCount}{' '}
          <span className="text-xs font-normal text-(--text-muted)">
            sesi
          </span>
        </div>
      </Card>

      <Card className="p-5 bg-(--bg-subtle)/50">
        <div className="text-xs text-(--text-muted)">
          Riwayat Sesi Selesai
        </div>
        <div className="text-2xl font-bold font-mono-tabular text-(--text-primary) mt-1">
          {completedCount}{' '}
          <span className="text-xs font-normal text-(--text-muted)">
            sesi
          </span>
        </div>
      </Card>
    </section>
  );
}
