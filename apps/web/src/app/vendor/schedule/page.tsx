'use client';

import { useState } from 'react';
import { Lock, Unlock } from 'lucide-react';
import { EmptyState } from '@aurora/ui/components/data-state';
import { Badge } from '@aurora/ui/components/ui/badge';
import { Card } from '@aurora/ui/components/ui/card';
import { Input } from '@aurora/ui/components/ui/input';
import { Select } from '@aurora/ui/components/ui/select';
import { CATEGORY_LABELS, MOCK_SPACES } from '@/data/mockData';
import { VENDOR_ALL_SLOTS } from '@/data/mockOperations';

export default function VendorSchedulePage() {
  const [selectedSlug, setSelectedSlug] = useState<string>(
    MOCK_SPACES[0]?.slug ?? 'bima-executive-boardroom'
  );
  const [selectedDate, setSelectedDate] = useState<string>('2026-12-09');
  const [maintenanceBlocks, setMaintenanceBlocks] = useState<Record<string, string[]>>({
    'bima-executive-boardroom': ['17:00 - 18:00'],
    'saraswati-quiet-coworking-pod': [],
    'nakula-acoustic-recording-studio': ['09:00 - 10:00'],
  });

  const activeSpace = MOCK_SPACES.find((s) => s.slug === selectedSlug) ?? MOCK_SPACES[0];

  if (!activeSpace) {
    return (
      <main className="max-w-7xl mx-auto px-6 py-8">
        <Card className="p-4">
          <EmptyState
            title="Data ruangan belum tersedia."
            description="Tambahkan unit ruangan terlebih dahulu untuk mengelola jadwal okupansi."
          />
        </Card>
      </main>
    );
  }

  const blockedForSpace = maintenanceBlocks[activeSpace.slug] ?? [];

  const toggleMaintenanceSlot = (slot: string) => {
    setMaintenanceBlocks((prev) => {
      const current = prev[activeSpace.slug] ?? [];
      const exists = current.includes(slot);
      return {
        ...prev,
        [activeSpace.slug]: exists
          ? current.filter((s) => s !== slot)
          : [...current, slot],
      };
    });
  };

  return (
    <main className="max-w-7xl mx-auto px-6 py-8 space-y-8">
      {/* Header & Filter Ruangan / Tanggal */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-(--border-subtle)">
        <div>
          <h1 className="text-2xl font-bold tracking-[-0.02em] text-(--text-primary)">
            Kalender Okupansi &amp; Blokir Maintenance
          </h1>
          <div className="flex flex-wrap items-center gap-2 mt-1">
            <p className="text-[13px] text-(--text-muted)">
              Pantau jadwal terisi penyewa dan kunci slot jam tertentu untuk kebutuhan perawatan ruangan.
            </p>
            <Badge variant="outline" className="font-medium">
              [DATA SIMULASI] Belum terhubung ke API
            </Badge>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="w-full sm:w-64">
            <Select
              aria-label="Pilih ruangan"
              value={selectedSlug}
              onChange={(e) => setSelectedSlug(e.target.value)}
            >
              {MOCK_SPACES.map((space) => (
                <option key={space.slug} value={space.slug}>
                  {space.name} ({CATEGORY_LABELS[space.category]})
                </option>
              ))}
            </Select>
          </div>

          <div className="w-full sm:w-44">
            <Input
              type="date"
              aria-label="Pilih tanggal"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="font-mono-tabular font-medium"
            />
          </div>
        </div>
      </div>

      {/* Legenda Status Slot */}
      <div className="flex flex-wrap items-center gap-5 text-xs text-(--text-secondary)">
        <span className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-xs border border-(--border-subtle) bg-(--bg-surface)" />
          Kosong (Klik untuk Blokir Maintenance)
        </span>
        <span className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-xs bg-(--status-danger-bg) border border-(--status-danger-text)/30" />
          Blokir Maintenance Staff
        </span>
        <span className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-xs bg-(--status-success-bg) border border-(--status-success-text)/30" />
          Terisi Penyewa (Lunas)
        </span>
        <span className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-xs bg-(--status-warning-bg) border border-(--status-warning-text)/30" />
          Hold Checkout (15 Menit)
        </span>
      </div>

      {/* Grid Slot Jam */}
      <Card className="p-6 space-y-5">
        <div className="flex items-center justify-between border-b border-(--border-subtle) pb-4">
          <div>
            <h2 className="text-base font-semibold text-(--text-primary)">{activeSpace.name}</h2>
            <p className="text-xs text-(--text-muted)">
              Tanggal: <strong className="font-mono-tabular">{selectedDate}</strong> •{' '}
              {activeSpace.address}
            </p>
          </div>
          <Badge variant="secondary" className="font-mono-tabular">
            {blockedForSpace.length} slot diblokir maintenance
          </Badge>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 font-mono-tabular">
          {VENDOR_ALL_SLOTS.map((slot) => {
            const isBooked = activeSpace.bookedSlots.includes(slot);
            const isLocked = activeSpace.lockedSlots.includes(slot);
            const isMaintenance = blockedForSpace.includes(slot);

            if (isBooked) {
              return (
                <div
                  key={slot}
                  className="p-4 rounded-lg border border-(--status-success-text)/30 bg-(--status-success-bg) space-y-1"
                >
                  <div className="text-xs font-bold text-(--status-success-text)">{slot}</div>
                  <div className="text-[11px] font-semibold text-(--status-success-text)">
                    Terisi Penyewa
                  </div>
                  <div className="text-[10px] text-(--text-secondary)">
                    Tidak dapat diubah manual
                  </div>
                </div>
              );
            }

            if (isLocked) {
              return (
                <div
                  key={slot}
                  className="p-4 rounded-lg border border-(--status-warning-text)/30 bg-(--status-warning-bg) space-y-1"
                >
                  <div className="text-xs font-bold text-(--status-warning-text)">{slot}</div>
                  <div className="text-[11px] font-semibold text-(--status-warning-text)">
                    Sedang Checkout (15m)
                  </div>
                  <div className="text-[10px] text-(--text-secondary)">
                    Menunggu pembayaran user
                  </div>
                </div>
              );
            }

            return (
              <button
                key={slot}
                type="button"
                onClick={() => toggleMaintenanceSlot(slot)}
                className={`p-4 rounded-lg border text-left transition cursor-pointer space-y-1 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 ${
                  isMaintenance
                    ? 'border-(--status-danger-text)/30 bg-(--status-danger-bg)'
                    : 'border-(--border-subtle) bg-(--bg-canvas) hover:border-(--text-primary)'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`text-xs font-bold ${
                      isMaintenance ? 'text-(--status-danger-text)' : 'text-(--text-primary)'
                    }`}
                  >
                    {slot}
                  </span>
                  {isMaintenance ? (
                    <Lock className="size-3.5 text-(--status-danger-text)" aria-hidden="true" />
                  ) : (
                    <Unlock className="size-3.5 text-(--text-muted)" aria-hidden="true" />
                  )}
                </div>
                <div
                  className={`text-[11px] font-semibold ${
                    isMaintenance
                      ? 'text-(--status-danger-text)'
                      : 'text-(--text-secondary)'
                  }`}
                >
                  {isMaintenance ? 'Diblokir (Maintenance)' : 'Tersedia untuk Umum'}
                </div>
                <div className="text-[10px] text-(--text-muted)">
                  {isMaintenance ? 'Klik untuk buka kembali' : 'Klik untuk blokir slot'}
                </div>
              </button>
            );
          })}
        </div>
      </Card>
    </main>
  );
}
