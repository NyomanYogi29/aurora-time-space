'use client';

import { useState } from 'react';
import { Check, X } from 'lucide-react';
import { EmptyState } from '@aurora/ui/components/data-state';
import { Badge } from '@aurora/ui/components/ui/badge';
import { Button } from '@aurora/ui/components/ui/button';
import { Card } from '@aurora/ui/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@aurora/ui/components/ui/table';
import { CATEGORY_LABELS, MOCK_SPACES, type SpaceStatus } from '@/data/mockData';
import { MOCK_BOOKINGS } from '@/data/mockBookings';
import {
  INITIAL_VENUE_SUBMISSIONS,
  type VendorVenueSubmission,
} from '@/data/mockOperations';

const STATUS_LABELS: Record<SpaceStatus, string> = {
  APPROVED: 'Disetujui',
  PENDING_REVIEW: 'Menunggu Review',
  REJECTED: 'Ditolak',
};

const STATUS_BADGE_VARIANT: Record<SpaceStatus, 'success' | 'warning' | 'destructive'> = {
  APPROVED: 'success',
  PENDING_REVIEW: 'warning',
  REJECTED: 'destructive',
};

export default function AdminDashboardPage() {
  const [submissions, setSubmissions] = useState<VendorVenueSubmission[]>(INITIAL_VENUE_SUBMISSIONS);
  const [statusFilter, setStatusFilter] = useState<'ALL' | SpaceStatus>('ALL');

  const handleModeration = (id: string, nextStatus: SpaceStatus) => {
    setSubmissions((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status: nextStatus } : item))
    );
  };

  const pendingCount = submissions.filter((s) => s.status === 'PENDING_REVIEW').length;
  const filteredSubmissions = submissions.filter((s) =>
    statusFilter === 'ALL' ? true : s.status === statusFilter
  );

  const totalPlatformGMV = MOCK_BOOKINGS.filter((b) => b.status !== 'CANCELLED').reduce(
    (sum, b) => sum + b.totalPrice,
    0
  );

  return (
    <main className="max-w-7xl mx-auto px-6 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-(--border-subtle)">
        <div>
          <h1 className="text-2xl font-bold tracking-[-0.02em] text-(--text-primary)">
            Moderasi Ruang &amp; Monitoring Platform
          </h1>
          <p className="text-[13px] text-(--text-muted) mt-1">
            Verifikasi pengajuan ruangan baru dari mitra sebelum dipublikasikan ke katalog penyewa.
          </p>
        </div>
        <Badge variant="outline" className="self-start md:self-auto px-2.5 py-1 font-medium">
          [DATA SIMULASI] Belum terhubung ke API
        </Badge>
      </div>

      {/* Ringkasan Platform: 1 metrik aksi utama + 3 metrik monitoring */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-5 border-2 border-(--text-primary)">
          <div className="text-xs font-semibold text-(--text-primary)">Antrean Moderasi Ruang</div>
          <div className="text-2xl font-bold font-mono-tabular text-(--text-primary) mt-1">
            {pendingCount} <span className="text-xs font-normal text-(--text-muted)">perlu review</span>
          </div>
        </Card>

        <Card className="p-5 bg-(--bg-subtle)/50">
          <div className="text-xs text-(--text-muted)">Ruangan Aktif di Katalog</div>
          <div className="text-2xl font-bold font-mono-tabular text-(--text-primary) mt-1">
            {MOCK_SPACES.length} <span className="text-xs font-normal text-(--text-muted)">ruang</span>
          </div>
        </Card>

        <Card className="p-5 bg-(--bg-subtle)/50">
          <div className="text-xs text-(--text-muted)">Total Transaksi Tercatat</div>
          <div className="text-2xl font-bold font-mono-tabular text-(--text-primary) mt-1">
            {MOCK_BOOKINGS.length}{' '}
            <span className="text-xs font-normal text-(--text-muted)">pesanan</span>
          </div>
        </Card>

        <Card className="p-5 bg-(--bg-subtle)/50">
          <div className="text-xs text-(--text-muted)">Volume Transaksi (GMV)</div>
          <div className="text-2xl font-bold font-mono-tabular text-(--text-primary) mt-1">
            Rp {totalPlatformGMV.toLocaleString('id-ID')}
          </div>
        </Card>
      </section>

      {/* Tabel Moderasi Pengajuan Ruangan */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-base font-semibold text-(--text-primary)">
            Daftar Pengajuan Ruangan Mitra
          </h2>

          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'ALL', label: 'Semua' },
                { id: 'PENDING_REVIEW', label: `Perlu Review (${pendingCount})` },
                { id: 'APPROVED', label: 'Disetujui' },
                { id: 'REJECTED', label: 'Ditolak' },
              ] as const
            ).map((tab) => (
              <Button
                key={tab.id}
                type="button"
                size="sm"
                variant={statusFilter === tab.id ? 'default' : 'secondary'}
                onClick={() => setStatusFilter(tab.id)}
                className={
                  statusFilter === tab.id
                    ? 'bg-(--text-primary) text-(--bg-surface) hover:bg-(--text-primary)/90 min-h-9 text-xs'
                    : 'min-h-9 text-xs'
                }
              >
                {tab.label}
              </Button>
            ))}
          </div>
        </div>

        {filteredSubmissions.length === 0 ? (
          <Card className="p-4">
            <EmptyState
              title={`Tidak ada pengajuan dengan status "${statusFilter === 'ALL' ? 'Semua' : STATUS_LABELS[statusFilter]}".`}
              description="Ubah filter status untuk melihat pengajuan ruangan lainnya."
              action={
                statusFilter !== 'ALL' ? (
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => setStatusFilter('ALL')}
                    className="bg-(--text-primary) text-(--bg-surface) hover:bg-(--text-primary)/90"
                  >
                    Tampilkan Semua Pengajuan
                  </Button>
                ) : undefined
              }
            />
          </Card>
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead>Nama Ruangan &amp; Venue</TableHead>
                <TableHead>Mitra / Pemilik</TableHead>
                <TableHead>Kategori</TableHead>
                <TableHead>Tarif / Jam</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Aksi Moderasi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredSubmissions.map((item) => (
                <TableRow key={item.id}>
                  <TableCell>
                    <div className="font-semibold text-(--text-primary)">{item.spaceName}</div>
                    <div className="text-(--text-muted)">
                      {item.venueName} • {item.city} (Maks. {item.capacity} org)
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="font-medium text-(--text-primary)">{item.ownerName}</div>
                    <div className="text-(--text-muted)">Diajukan: {item.submittedAt}</div>
                  </TableCell>
                  <TableCell className="text-(--text-secondary)">
                    {CATEGORY_LABELS[item.category]}
                  </TableCell>
                  <TableCell className="font-mono-tabular font-semibold text-(--text-primary)">
                    Rp {item.pricePerHour.toLocaleString('id-ID')}
                  </TableCell>
                  <TableCell>
                    <Badge variant={STATUS_BADGE_VARIANT[item.status]}>
                      {STATUS_LABELS[item.status]}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="inline-flex items-center gap-2">
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        disabled={item.status === 'APPROVED'}
                        onClick={() => handleModeration(item.id, 'APPROVED')}
                        className="bg-(--status-success-bg) text-(--status-success-text) hover:bg-(--status-success-bg)/80 hover:text-(--status-success-text) font-semibold text-xs"
                      >
                        <Check className="size-3.5" aria-hidden="true" />
                        Setujui
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="destructive"
                        disabled={item.status === 'REJECTED'}
                        onClick={() => handleModeration(item.id, 'REJECTED')}
                        className="bg-(--status-danger-bg) text-(--status-danger-text) hover:bg-(--status-danger-bg)/80 font-semibold text-xs"
                      >
                        <X className="size-3.5" aria-hidden="true" />
                        Tolak
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </section>
    </main>
  );
}
