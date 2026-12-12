'use client';

import { useState } from 'react';
import { Check, Eye, Pause, Search, X } from 'lucide-react';
import { EmptyState } from '@aurora/ui/components/data-state';
import { Badge } from '@aurora/ui/components/ui/badge';
import { Button } from '@aurora/ui/components/ui/button';
import { Card } from '@aurora/ui/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@aurora/ui/components/ui/dialog';
import { Input } from '@aurora/ui/components/ui/input';
import { CATEGORY_LABELS, type SpaceStatus } from '@/data/mockData';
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

export default function AdminSpacesAuditPage() {
  const [spaces, setSpaces] = useState<VendorVenueSubmission[]>(INITIAL_VENUE_SUBMISSIONS);
  const [statusFilter, setStatusFilter] = useState<'ALL' | SpaceStatus>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDetail, setSelectedDetail] = useState<VendorVenueSubmission | null>(null);

  const handleUpdateStatus = (id: string, nextStatus: SpaceStatus) => {
    setSpaces((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status: nextStatus } : item))
    );
    setSelectedDetail((prev) => (prev && prev.id === id ? { ...prev, status: nextStatus } : prev));
  };

  const filteredSpaces = spaces.filter((sp) => {
    const matchStatus = statusFilter === 'ALL' ? true : sp.status === statusFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchQuery =
      !q ||
      sp.spaceName.toLowerCase().includes(q) ||
      sp.venueName.toLowerCase().includes(q) ||
      sp.ownerName.toLowerCase().includes(q) ||
      sp.city.toLowerCase().includes(q);
    return matchStatus && matchQuery;
  });

  return (
    <main className="max-w-7xl mx-auto px-6 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-(--border-subtle)">
        <div>
          <h1 className="text-2xl font-bold tracking-[-0.02em] text-(--text-primary)">
            Audit &amp; Katalog Seluruh Ruangan
          </h1>
          <p className="text-[13px] text-(--text-muted) mt-0.5">
            Tinjau kelengkapan unit ruangan mitra, daftar alat tambahan, serta status publikasi di katalog.
          </p>
        </div>
        <Badge variant="outline" className="self-start md:self-auto px-2.5 py-1 font-medium">
          [DATA SIMULASI] Belum terhubung ke API
        </Badge>
      </div>

      {/* Filter & Pencarian */}
      <section className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'ALL', label: `Semua (${spaces.length})` },
                {
                  id: 'PENDING_REVIEW',
                  label: `Menunggu Review (${spaces.filter((s) => s.status === 'PENDING_REVIEW').length})`,
                },
                {
                  id: 'APPROVED',
                  label: `Tayang (${spaces.filter((s) => s.status === 'APPROVED').length})`,
                },
                {
                  id: 'REJECTED',
                  label: `Ditolak (${spaces.filter((s) => s.status === 'REJECTED').length})`,
                },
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

          <div className="relative w-full md:w-72">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              type="search"
              aria-label="Cari ruangan"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama ruangan, venue, mitra, atau kota..."
              className="pl-8"
            />
          </div>
        </div>

        {/* Grid Kartu Audit Ruangan */}
        {filteredSpaces.length === 0 ? (
          <Card className="p-4">
            <EmptyState
              title="Tidak ada ruangan yang cocok dengan filter saat ini."
              description="Ubah kata kunci pencarian atau pilih filter status lainnya."
              action={
                <Button
                  type="button"
                  size="sm"
                  onClick={() => {
                    setStatusFilter('ALL');
                    setSearchQuery('');
                  }}
                  className="bg-(--text-primary) text-(--bg-surface) hover:bg-(--text-primary)/90"
                >
                  Reset Filter
                </Button>
              }
            />
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredSpaces.map((sp) => (
              <Card
                key={sp.id}
                className="p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="secondary" className="font-medium">
                      {CATEGORY_LABELS[sp.category]}
                    </Badge>
                    <Badge variant={STATUS_BADGE_VARIANT[sp.status]}>
                      {STATUS_LABELS[sp.status]}
                    </Badge>
                  </div>

                  <div>
                    <h2 className="text-base font-bold text-(--text-primary)">{sp.spaceName}</h2>
                    <p className="text-xs text-(--text-secondary)">
                      {sp.venueName} • {sp.city} (Mitra: {sp.ownerName})
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 pt-1 font-mono-tabular text-xs text-(--text-primary)">
                    <span>
                      Tarif: <strong>Rp {sp.pricePerHour.toLocaleString('id-ID')}</strong>/jam
                    </span>
                    <span>
                      Kapasitas: <strong>{sp.capacity} org</strong>
                    </span>
                    <span>Alat Tambahan: {sp.addons?.length ?? 0} item</span>
                  </div>
                </div>

                <div className="pt-3 border-t border-(--border-subtle) flex flex-wrap items-center justify-between gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => setSelectedDetail(sp)}
                    className="text-xs"
                  >
                    <Eye className="size-3.5" aria-hidden="true" />
                    Periksa Detail
                  </Button>

                  <div className="flex items-center gap-2">
                    {sp.status !== 'APPROVED' && (
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={() => handleUpdateStatus(sp.id, 'APPROVED')}
                        className="bg-(--status-success-bg) text-(--status-success-text) hover:bg-(--status-success-bg)/80 hover:text-(--status-success-text) font-semibold text-xs"
                      >
                        <Check className="size-3.5" aria-hidden="true" />
                        Setujui Tayang
                      </Button>
                    )}
                    {sp.status === 'APPROVED' && (
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={() => handleUpdateStatus(sp.id, 'PENDING_REVIEW')}
                        className="bg-(--status-warning-bg) text-(--status-warning-text) hover:bg-(--status-warning-bg)/80 hover:text-(--status-warning-text) font-semibold text-xs"
                      >
                        <Pause className="size-3.5" aria-hidden="true" />
                        Tangguhkan
                      </Button>
                    )}
                    {sp.status !== 'REJECTED' && (
                      <Button
                        type="button"
                        size="sm"
                        variant="destructive"
                        onClick={() => handleUpdateStatus(sp.id, 'REJECTED')}
                        className="bg-(--status-danger-bg) text-(--status-danger-text) hover:bg-(--status-danger-bg)/80 font-semibold text-xs"
                      >
                        <X className="size-3.5" aria-hidden="true" />
                        Tolak
                      </Button>
                    )}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* Dialog Detail Audit Ruangan */}
      <Dialog
        open={selectedDetail !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedDetail(null);
        }}
      >
        <DialogContent className="space-y-5">
          {selectedDetail && (
            <>
              <DialogHeader>
                <span className="text-[11px] font-medium text-(--text-muted)">
                  {CATEGORY_LABELS[selectedDetail.category]} • Diajukan {selectedDetail.submittedAt}
                </span>
                <DialogTitle className="text-lg">{selectedDetail.spaceName}</DialogTitle>
                <DialogDescription>
                  {selectedDetail.venueName} — {selectedDetail.city}
                </DialogDescription>
              </DialogHeader>

              <div className="grid grid-cols-2 gap-3 text-xs p-3.5 rounded-md bg-(--bg-subtle)">
                <div>
                  <div className="text-(--text-muted)">Pemilik / Mitra</div>
                  <div className="font-semibold text-(--text-primary)">{selectedDetail.ownerName}</div>
                </div>
                <div>
                  <div className="text-(--text-muted)">Tarif &amp; Kapasitas</div>
                  <div className="font-mono-tabular font-semibold text-(--text-primary)">
                    Rp {selectedDetail.pricePerHour.toLocaleString('id-ID')}/jam • {selectedDetail.capacity} org
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-semibold text-(--text-primary)">
                  Daftar Alat Tambahan Terdaftar ({selectedDetail.addons?.length ?? 0})
                </div>
                {(selectedDetail.addons ?? []).length === 0 ? (
                  <p className="text-xs text-(--text-muted)">Tidak ada alat tambahan.</p>
                ) : (
                  <ul className="space-y-1.5 text-xs">
                    {(selectedDetail.addons ?? []).map((addon) => (
                      <li
                        key={addon.id}
                        className="flex justify-between p-2.5 rounded border border-(--border-subtle)"
                      >
                        <span className="text-(--text-primary)">
                          {addon.name} (maks. {addon.maxQty})
                        </span>
                        <span className="font-mono-tabular text-(--text-secondary)">
                          Rp {addon.price.toLocaleString('id-ID')} / {addon.unitLabel}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <DialogFooter>
                <Button
                  type="button"
                  variant="destructive"
                  onClick={() => handleUpdateStatus(selectedDetail.id, 'REJECTED')}
                  className="bg-(--status-danger-bg) text-(--status-danger-text) hover:bg-(--status-danger-bg)/80 font-semibold text-xs"
                >
                  <X className="size-3.5" aria-hidden="true" />
                  Tolak Pengajuan
                </Button>
                <Button
                  type="button"
                  onClick={() => handleUpdateStatus(selectedDetail.id, 'APPROVED')}
                  className="text-xs font-semibold"
                >
                  <Check className="size-3.5" aria-hidden="true" />
                  Setujui &amp; Publikasikan
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </main>
  );
}
