"use client";

import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { Badge } from "@aurora/ui/components/ui/badge";
import { Button } from "@aurora/ui/components/ui/button";
import { Card } from "@aurora/ui/components/ui/card";
import { AddNewAddOn } from "@/components/vendor/AddNewAddOn";
import { AddNewSpace } from "@/components/vendor/AddNewSpace";
import {
  CATEGORY_LABELS,
  type AdditionalItem,
  type SpaceStatus,
} from "@/data/mockData";
import {
  INITIAL_VENUE_SUBMISSIONS,
  type VendorVenueSubmission,
} from "@/data/mockOperations";

const SPACE_STATUS_LABELS: Record<SpaceStatus, string> = {
  APPROVED: "Aktif / Tayang",
  PENDING_REVIEW: "Menunggu Verifikasi",
  REJECTED: "Ditolak",
};

const SPACE_STATUS_VARIANT: Record<
  SpaceStatus,
  "success" | "warning" | "destructive"
> = {
  APPROVED: "success",
  PENDING_REVIEW: "warning",
  REJECTED: "destructive",
};

export default function VendorSpacesPage() {
  const [spaces, setSpaces] = useState<VendorVenueSubmission[]>(
    INITIAL_VENUE_SUBMISSIONS,
  );
  const [selectedSpaceId, setSelectedSpaceId] = useState<string>(
    INITIAL_VENUE_SUBMISSIONS[2]?.id ?? INITIAL_VENUE_SUBMISSIONS[0]?.id ?? "",
  );

  // State Modal Tambah & Edit Ruangan
  const [isAddSpaceOpen, setIsAddSpaceOpen] = useState(false);
  const [editingSpace, setEditingSpace] =
    useState<VendorVenueSubmission | null>(null);

  const selectedSpace =
    spaces.find((s) => s.id === selectedSpaceId) ?? spaces[0];
  const currentAddons = selectedSpace?.addons ?? [];

  const handleCreateSpace = (newEntry: VendorVenueSubmission) => {
    setSpaces((prev) => [newEntry, ...prev]);
    setSelectedSpaceId(newEntry.id);
  };

  const handleUpdateSpace = (updatedEntry: VendorVenueSubmission) => {
    setSpaces((prev) =>
      prev.map((sp) => (sp.id === updatedEntry.id ? updatedEntry : sp)),
    );
  };

  const handleAddAddon = (newItem: AdditionalItem) => {
    if (!selectedSpace) return;
    setSpaces((prev) =>
      prev.map((sp) =>
        sp.id === selectedSpace.id
          ? { ...sp, addons: [...(sp.addons ?? []), newItem] }
          : sp,
      ),
    );
  };

  const handleRemoveAddon = (addonId: string) => {
    if (!selectedSpace) return;
    setSpaces((prev) =>
      prev.map((sp) =>
        sp.id === selectedSpace.id
          ? {
              ...sp,
              addons: (sp.addons ?? []).filter((item) => item.id !== addonId),
            }
          : sp,
      ),
    );
  };

  return (
    <main className="max-w-7xl mx-auto px-6 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-(--border-subtle)">
        <div>
          <h1 className="text-2xl font-bold tracking-[-0.02em] text-(--text-primary)">
            Manajemen Unit Ruangan &amp; Alat Tambahan
          </h1>
          <div className="flex flex-wrap items-center gap-2 mt-1">
            <p className="text-[13px] text-(--text-muted)">
              Kelola daftar ruangan venue beserta katalog perlengkapan sewa
              tambahan (Additional Items).
            </p>
            <Badge variant="outline" className="font-medium">
              [DATA SIMULASI] Belum terhubung ke API
            </Badge>
          </div>
        </div>

        <Button
          type="button"
          onClick={() => setIsAddSpaceOpen(true)}
          className="self-start md:self-auto min-h-10 px-4 text-xs font-semibold"
        >
          <Plus className="size-3.5" aria-hidden="true" />
          Ajukan Unit Ruangan Baru
        </Button>
      </div>

      {/* Split Layout: Daftar Ruangan (Kiri) & Kelola Additional Items (Kanan) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Daftar Ruangan */}
        <section className="lg:col-span-5 space-y-3">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-(--text-muted)">
            Daftar Ruangan ({spaces.length})
          </h2>

          {spaces.map((sp) => {
            const isSelected = sp.id === selectedSpace?.id;
            const addonCount = sp.addons?.length ?? 0;

            return (
              <button
                key={sp.id}
                type="button"
                onClick={() => setSelectedSpaceId(sp.id)}
                className={`w-full text-left p-4 rounded-lg border transition cursor-pointer space-y-2 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 ${
                  isSelected
                    ? "border-(--accent-primary) bg-(--bg-surface) ring-1 ring-(--accent-primary)"
                    : "border-(--border-subtle) bg-(--bg-surface) hover:border-(--text-primary)"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-medium text-(--text-muted)">
                    {CATEGORY_LABELS[sp.category]}
                  </span>
                  <Badge
                    variant={SPACE_STATUS_VARIANT[sp.status]}
                    className="text-[10px]"
                  >
                    {SPACE_STATUS_LABELS[sp.status]}
                  </Badge>
                </div>

                <div className="text-sm font-semibold text-(--text-primary)">
                  {sp.spaceName}
                </div>

                <div className="flex items-center justify-between text-xs text-(--text-secondary) font-mono-tabular">
                  <span>
                    Rp {sp.pricePerHour.toLocaleString("id-ID")} / jam
                  </span>
                  <span>
                    Maks. {sp.capacity} org • {addonCount} alat
                  </span>
                </div>
              </button>
            );
          })}
        </section>

        {/* Pengaturan Additional Items untuk Ruangan Terpilih */}
        {selectedSpace && (
          <Card className="lg:col-span-7 p-6 space-y-6">
            <div className="pb-4 border-b border-(--border-subtle) flex items-start justify-between gap-3">
              <div>
                <span className="text-xs text-(--text-muted)">
                  Konfigurasi Alat Tambahan
                </span>
                <h2 className="text-lg font-bold text-(--text-primary) mt-0.5">
                  {selectedSpace.spaceName}
                </h2>
                <p className="text-xs text-(--text-muted) mt-0.5">
                  Item di bawah ini akan tampil sebagai opsi tambahan saat
                  penyewa memilih slot ruangan ini.
                </p>
              </div>
              <Button
                type="button"
                size="xs"
                variant="outline"
                onClick={() => setEditingSpace(selectedSpace)}
                className="shrink-0 text-xs"
              >
                <Pencil className="size-3" aria-hidden="true" />
                Edit Ruangan
              </Button>
            </div>

            {/* Daftar Item Saat Ini */}
            <div className="space-y-2.5">
              {currentAddons.length === 0 ? (
                <p className="text-xs text-(--text-muted) py-4 text-center bg-(--bg-subtle) rounded-md">
                  Belum ada alat tambahan untuk ruangan ini. Tambahkan melalui
                  form di bawah.
                </p>
              ) : (
                currentAddons.map((addon) => (
                  <div
                    key={addon.id}
                    className="p-3.5 rounded-md border border-(--border-subtle) bg-(--bg-canvas) flex items-center justify-between gap-3"
                  >
                    <div>
                      <div className="text-xs font-semibold text-(--text-primary)">
                        {addon.name}
                      </div>
                      {addon.notes && (
                        <div className="text-[11px] text-(--text-muted)">
                          {addon.notes}
                        </div>
                      )}
                      <div className="font-mono-tabular text-[11px] text-(--text-secondary) mt-1">
                        Rp {addon.price.toLocaleString("id-ID")} (
                        {addon.unitLabel}) • Maks. {addon.maxQty} unit
                      </div>
                    </div>

                    <Button
                      type="button"
                      size="xs"
                      variant="destructive"
                      onClick={() => handleRemoveAddon(addon.id)}
                      className="bg-(--status-danger-bg) text-(--status-danger-text) hover:bg-(--status-danger-bg)/80 font-semibold shrink-0"
                    >
                      <Trash2 className="size-3" aria-hidden="true" />
                      Hapus
                    </Button>
                  </div>
                ))
              )}
            </div>

            {/* Form Tambah Item Baru */}
            <AddNewAddOn onAddAddon={handleAddAddon} />
          </Card>
        )}
      </div>

      {/* Dialog Tambah Unit Ruangan */}
      <AddNewSpace
        open={isAddSpaceOpen}
        onOpenChange={setIsAddSpaceOpen}
        onCreateSpace={handleCreateSpace}
        defaultPrice="125000"
        submitLabel="Kirim Pengajuan"
      />

      {/* Dialog Edit Unit Ruangan */}
      <AddNewSpace
        open={Boolean(editingSpace)}
        onOpenChange={(open) => {
          if (!open) setEditingSpace(null);
        }}
        initialSpace={editingSpace}
        onUpdateSpace={handleUpdateSpace}
      />
    </main>
  );
}
