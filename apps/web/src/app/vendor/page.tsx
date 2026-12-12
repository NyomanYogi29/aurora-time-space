'use client';

import { useState } from 'react';
import { CheckCircle2, Plus } from 'lucide-react';
import { EmptyState } from '@aurora/ui/components/data-state';
import { Badge } from '@aurora/ui/components/ui/badge';
import { Button } from '@aurora/ui/components/ui/button';
import { Card } from '@aurora/ui/components/ui/card';
import { toast } from '@aurora/ui/components/ui/toast';
import { AddNewSpace } from '@/components/vendor/AddNewSpace';
import { ETicketSubmissionForm } from '@/components/vendor/eTicketSubmissionForm';
import { CATEGORY_LABELS, type SpaceStatus } from '@/data/mockData';
import {
  INITIAL_VENDOR_CHECKINS,
  INITIAL_VENUE_SUBMISSIONS,
  type VendorCheckInItem,
  type VendorVenueSubmission,
} from '@/data/mockOperations';

const SUBMISSION_STATUS_LABELS: Record<SpaceStatus, string> = {
  APPROVED: 'Tayang',
  PENDING_REVIEW: 'Menunggu Review',
  REJECTED: 'Ditolak',
};

const SUBMISSION_STATUS_VARIANT: Record<SpaceStatus, 'success' | 'warning' | 'destructive'> = {
  APPROVED: 'success',
  PENDING_REVIEW: 'warning',
  REJECTED: 'destructive',
};

export default function VendorDashboardPage() {
  const [checkIns, setCheckIns] = useState<VendorCheckInItem[]>(INITIAL_VENDOR_CHECKINS);
  const [submissions, setSubmissions] = useState<VendorVenueSubmission[]>(INITIAL_VENUE_SUBMISSIONS);

  // State Modal Tambah Ruangan Baru
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const handleVerifyCode = (code: string): boolean => {
    const cleaned = code.trim().toUpperCase();
    if (!cleaned) {
      toast.error('Masukkan kode booking terlebih dahulu sebelum melakukan verifikasi.');
      return false;
    }

    const found = checkIns.find((item) => item.bookingCode.toUpperCase() === cleaned);
    if (!found) {
      toast.error(`Kode booking "${cleaned}" tidak ditemukan pada jadwal hari ini.`);
      return false;
    }

    if (found.checkedIn) {
      toast.error(
        `Kode "${cleaned}" atas nama ${found.customerName} sudah melakukan check-in sebelumnya.`
      );
      return false;
    }

    setCheckIns((prev) =>
      prev.map((item) => (item.id === found.id ? { ...item, checkedIn: true } : item))
    );
    toast.success(
      `Check-in berhasil! Penyewa ${found.customerName} (${found.spaceName}) dipersilakan masuk.`
    );
    return true;
  };

  const handleToggleCheckIn = (id: string) => {
    setCheckIns((prev) =>
      prev.map((item) => (item.id === id ? { ...item, checkedIn: !item.checkedIn } : item))
    );
  };

  const handleCreateSpace = (created: VendorVenueSubmission) => {
    setSubmissions((prev) => [created, ...prev]);
    toast.success(
      `Ruangan "${created.spaceName}" berhasil diajukan dan menunggu verifikasi Admin.`
    );
  };

  const totalRevenueToday = checkIns.reduce((sum, item) => sum + item.totalPaid, 0);
  const checkedInCount = checkIns.filter((item) => item.checkedIn).length;

  return (
    <main className="max-w-7xl mx-auto px-6 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-(--border-subtle)">
        <div>
          <h1 className="text-2xl font-bold tracking-[-0.02em] text-(--text-primary)">
            Operasional &amp; Check-in Lokasi
          </h1>
          <div className="flex flex-wrap items-center gap-2 mt-1">
            <p className="text-[13px] text-(--text-muted)">
              Lokasi aktif: Aurora Hub Renon
            </p>
            <Badge variant="outline" className="font-medium">
              [DATA SIMULASI] Belum terhubung ke API
            </Badge>
          </div>
        </div>
        <Button
          type="button"
          onClick={() => setIsAddModalOpen(true)}
          className="min-h-10 px-4 text-xs font-semibold self-start md:self-auto"
        >
          <Plus className="size-3.5" aria-hidden="true" />
          Tambah Unit Ruang
        </Button>
      </div>

      {/* Ringkasan Operasional: 1 metrik aksi utama + 2 metrik ringkasan */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="p-5 border-2 border-(--text-primary)">
          <div className="text-xs font-semibold text-(--text-primary)">Jadwal Sesi Hari Ini</div>
          <div className="text-2xl font-bold font-mono-tabular text-(--text-primary) mt-1">
            {checkedInCount} / {checkIns.length}{' '}
            <span className="text-xs font-normal text-(--text-muted)">sudah check-in</span>
          </div>
        </Card>

        <Card className="p-5 bg-(--bg-subtle)/50">
          <div className="text-xs text-(--text-muted)">Pendapatan Kotor Hari Ini</div>
          <div className="text-2xl font-bold font-mono-tabular text-(--text-primary) mt-1">
            Rp {totalRevenueToday.toLocaleString('id-ID')}
          </div>
        </Card>

        <Card className="p-5 bg-(--bg-subtle)/50">
          <div className="text-xs text-(--text-muted)">Unit Ruangan Terdaftar</div>
          <div className="text-2xl font-bold font-mono-tabular text-(--text-primary) mt-1">
            {submissions.length}{' '}
            <span className="text-xs font-normal text-(--text-muted)">ruangan</span>
          </div>
        </Card>
      </section>

      {/* Validasi Cepat Kode E-Ticket */}
      <ETicketSubmissionForm onVerifyCode={handleVerifyCode} />

      {/* Daftar Jadwal Masuk & Persiapan Alat Tambahan */}
      <section className="space-y-4">
        <h2 className="text-base font-semibold text-(--text-primary)">
          Jadwal Masuk &amp; Daftar Alat Tambahan Hari Ini
        </h2>

        {checkIns.length === 0 ? (
          <Card className="p-4">
            <EmptyState
              title="Belum ada jadwal check-in untuk hari ini."
              description="Pesanan penyewa yang terkonfirmasi untuk hari ini akan muncul di daftar ini."
            />
          </Card>
        ) : (
          <div className="space-y-3">
            {checkIns.map((item) => (
              <Card
                key={item.id}
                className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono-tabular text-xs font-bold text-(--text-primary)">
                      #{item.bookingCode}
                    </span>
                    <Badge variant={item.checkedIn ? 'success' : 'warning'}>
                      {item.checkedIn ? 'Sudah Check-in' : 'Menunggu Kedatangan'}
                    </Badge>
                  </div>

                  <div className="text-sm font-semibold text-(--text-primary)">
                    {item.customerName}{' '}
                    <span className="font-normal text-(--text-secondary)">({item.spaceName})</span>
                  </div>

                  <div className="text-xs text-(--text-muted) font-mono-tabular">
                    Waktu: {item.timeSlot}
                  </div>

                  {item.additionalItems.length > 0 && (
                    <div className="pt-1 flex flex-wrap items-center gap-1.5">
                      <span className="text-[11px] font-medium text-(--text-secondary)">
                        Siapkan Alat:
                      </span>
                      {item.additionalItems.map((addon) => (
                        <Badge key={addon} variant="secondary" className="font-normal">
                          {addon}
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between lg:justify-end gap-4 pt-3 lg:pt-0 border-t lg:border-t-0 border-(--border-subtle)">
                  <div className="font-mono-tabular text-sm font-bold text-(--text-primary)">
                    Rp {item.totalPaid.toLocaleString('id-ID')}
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant={item.checkedIn ? 'outline' : 'default'}
                    onClick={() => handleToggleCheckIn(item.id)}
                    className="min-h-9 text-xs font-semibold"
                  >
                    <CheckCircle2 className="size-3.5" aria-hidden="true" />
                    {item.checkedIn ? 'Batalkan Status' : 'Konfirmasi Check-in'}
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* Status Pengajuan Unit Ruangan Milik Vendor */}
      <section className="space-y-4">
        <h2 className="text-base font-semibold text-(--text-primary)">
          Status Unit Ruangan &amp; Moderasi Admin
        </h2>

        {submissions.length === 0 ? (
          <Card className="p-4">
            <EmptyState
              title="Belum ada unit ruangan yang diajukan."
              description="Ajukan unit ruangan pertama Anda agar dapat ditinjau oleh Admin dan tampil di katalog."
              action={
                <Button
                  type="button"
                  size="sm"
                  onClick={() => setIsAddModalOpen(true)}
                  className="text-xs font-semibold"
                >
                  <Plus className="size-3.5" aria-hidden="true" />
                  Tambah Unit Ruang
                </Button>
              }
            />
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {submissions.map((sub) => (
              <Card
                key={sub.id}
                className="p-4 flex items-start justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="text-xs text-(--text-muted)">
                    {CATEGORY_LABELS[sub.category]} • Maks. {sub.capacity} Orang
                  </div>
                  <div className="text-sm font-semibold text-(--text-primary)">{sub.spaceName}</div>
                  <div className="font-mono-tabular text-xs text-(--text-secondary)">
                    Rp {sub.pricePerHour.toLocaleString('id-ID')} / jam
                  </div>
                </div>

                <Badge variant={SUBMISSION_STATUS_VARIANT[sub.status]} className="shrink-0">
                  {SUBMISSION_STATUS_LABELS[sub.status]}
                </Badge>
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* Dialog Tambah Unit Ruangan */}
      <AddNewSpace
        open={isAddModalOpen}
        onOpenChange={setIsAddModalOpen}
        onCreateSpace={handleCreateSpace}
        submitLabel="Ajukan ke Admin"
      />
    </main>
  );
}
