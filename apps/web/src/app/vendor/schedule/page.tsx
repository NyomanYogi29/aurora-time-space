"use client";

import { useState } from "react";
import type { SpaceSlotDto } from "@aurora/types";
import { DataState, EmptyState } from "@aurora/ui/components/data-state";
import { Card } from "@aurora/ui/components/ui/card";
import { Input } from "@aurora/ui/components/ui/input";
import { Select } from "@aurora/ui/components/ui/select";
import { Skeleton } from "@aurora/ui/components/ui/skeleton";
import { toast } from "@aurora/ui/components/ui/toast";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Lock, Unlock } from "lucide-react";
import { useSpaceAvailability } from "@/hooks/useSpaceAvailability";
import { CATEGORY_LABELS } from "@/lib/constants";
import { vendorService } from "@/service/vendor.service";

export default function VendorSchedulePage() {
  const queryClient = useQueryClient();
  const [selectedSlug, setSelectedSlug] = useState<string>("");
  const [selectedDate, setSelectedDate] = useState<string>(() =>
    new Date().toISOString().slice(0, 10),
  );

  const spacesQuery = useQuery({
    queryKey: ["vendor", "spaces"],
    queryFn: () => vendorService.getSpaces(),
  });

  const spaces = spacesQuery.data ?? [];
  const activeSpace =
    spaces.find((s) => s.slug === selectedSlug) ?? spaces[0] ?? null;

  const availabilityQuery = useSpaceAvailability(
    activeSpace?.slug ?? "",
    selectedDate,
    Boolean(activeSpace?.slug),
  );

  const maintenanceQuery = useQuery({
    queryKey: [
      "vendor",
      "maintenance",
      { spaceId: activeSpace?.id ?? "", date: selectedDate },
    ],
    queryFn: () =>
      vendorService.getMaintenance({
        spaceId: activeSpace!.id,
        date: selectedDate,
      }),
    enabled: Boolean(activeSpace?.id && selectedDate),
  });

  const createMaintMutation = useMutation({
    mutationFn: (slot: SpaceSlotDto) =>
      vendorService.createMaintenance({
        spaceId: activeSpace!.id,
        date: selectedDate,
        startTime: slot.startTime,
        endTime: slot.endTime,
        reason: "Perawatan ruangan",
      }),
    onSuccess: () => {
      toast.success("Slot berhasil diblokir untuk maintenance.");
      void queryClient.invalidateQueries({ queryKey: ["vendor", "maintenance"] });
      void queryClient.invalidateQueries({ queryKey: ["spaces", "availability"] });
    },
    onError: (err) => {
      toast.error(
        err instanceof Error ? err.message : "Gagal memblokir slot.",
      );
    },
  });

  const deleteMaintMutation = useMutation({
    mutationFn: (maintenanceId: string) =>
      vendorService.deleteMaintenance(maintenanceId),
    onSuccess: () => {
      toast.success("Blokir maintenance dibuka.");
      void queryClient.invalidateQueries({ queryKey: ["vendor", "maintenance"] });
      void queryClient.invalidateQueries({ queryKey: ["spaces", "availability"] });
    },
    onError: (err) => {
      toast.error(
        err instanceof Error ? err.message : "Gagal membuka blokir slot.",
      );
    },
  });

  const maintenanceSlots = maintenanceQuery.data ?? [];

  const handleToggleMaintenance = (slot: SpaceSlotDto) => {
    const existing = maintenanceSlots.find(
      (m) => m.startTime === slot.startTime && m.endTime === slot.endTime,
    );
    if (existing) {
      deleteMaintMutation.mutate(existing.id);
    } else if (slot.status === "AVAILABLE") {
      createMaintMutation.mutate(slot);
    }
  };

  return (
    <main className="max-w-7xl mx-auto px-6 py-8 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-(--border-subtle)">
        <div>
          <h1 className="text-2xl font-bold tracking-[-0.02em] text-(--text-primary)">
            Kalender Okupansi &amp; Blokir Maintenance
          </h1>
          <p className="text-[13px] text-(--text-muted) mt-1">
            Pantau jadwal terisi penyewa dan kunci slot jam tertentu untuk
            kebutuhan perawatan ruangan.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="w-full sm:w-64">
            <Select
              aria-label="Pilih ruangan"
              value={activeSpace?.slug ?? ""}
              onChange={(e) => setSelectedSlug(e.target.value)}
            >
              {spaces.map((space) => (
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

      <DataState
        isLoading={spacesQuery.isLoading || availabilityQuery.loading}
        isError={Boolean(spacesQuery.isError || availabilityQuery.error)}
        error={spacesQuery.error ?? availabilityQuery.error}
        data={spaces}
        isEmpty={(items) => items.length === 0}
        onRetry={() => void availabilityQuery.refetch()}
        loadingFallback={<Skeleton className="h-56 w-full rounded-lg" />}
        emptyFallback={
          <Card className="p-4">
            <EmptyState
              title="Data ruangan belum tersedia."
              description="Tambahkan unit ruangan terlebih dahulu untuk mengelola jadwal okupansi."
            />
          </Card>
        }
      >
        {() => (
          <Card className="p-6 space-y-5">
            <div className="flex flex-wrap items-center gap-5 text-xs text-(--text-secondary)">
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-xs border border-(--border-subtle) bg-(--bg-surface)" />
                Kosong (klik untuk blokir)
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-xs bg-(--status-danger-bg)" />
                Maintenance (klik untuk buka)
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-xs bg-(--bg-subtle)" />
                Terisi / Dikunci Penyewa
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono-tabular">
              {availabilityQuery.slots.map((slot) => {
                const label = `${slot.startTime} - ${slot.endTime}`;
                const isMaint = slot.status === "MAINTENANCE";
                const isOccupied =
                  slot.status === "BOOKED" || slot.status === "LOCKED";

                return (
                  <button
                    key={label}
                    type="button"
                    disabled={
                      isOccupied ||
                      createMaintMutation.isPending ||
                      deleteMaintMutation.isPending
                    }
                    onClick={() => handleToggleMaintenance(slot)}
                    className={`min-h-14 p-3 rounded-md border text-xs font-medium flex flex-col items-center justify-center gap-1 transition ${
                      isOccupied
                        ? "border-(--border-subtle) bg-(--bg-subtle) text-(--text-muted) cursor-not-allowed"
                        : isMaint
                          ? "border-(--status-danger-text)/40 bg-(--status-danger-bg) text-(--status-danger-text) cursor-pointer"
                          : "border-(--border-subtle) bg-(--bg-surface) hover:border-(--text-primary) text-(--text-primary) cursor-pointer"
                    }`}
                  >
                    <span>{label}</span>
                    <span className="inline-flex items-center gap-1 text-[10px]">
                      {isMaint ? (
                        <>
                          <Lock className="size-3" aria-hidden="true" />
                          Maintenance
                        </>
                      ) : isOccupied ? (
                        slot.status === "LOCKED" ? (
                          "Dikunci"
                        ) : (
                          "Terisi"
                        )
                      ) : (
                        <>
                          <Unlock className="size-3" aria-hidden="true" />
                          Kosong
                        </>
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          </Card>
        )}
      </DataState>
    </main>
  );
}
