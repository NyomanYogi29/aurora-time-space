"use client";

import { useState } from "react";
import type {
  CreateAddOnRequest,
  CreateSpaceRequest,
  SpaceStatus,
  SpaceSummaryDto,
  UpdateSpaceRequest,
} from "@aurora/types";
import { DataState, EmptyState } from "@aurora/ui/components/data-state";
import { Badge } from "@aurora/ui/components/ui/badge";
import { Button } from "@aurora/ui/components/ui/button";
import { Card } from "@aurora/ui/components/ui/card";
import { Skeleton } from "@aurora/ui/components/ui/skeleton";
import { toast } from "@aurora/ui/components/ui/toast";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { AddNewAddOn } from "@/components/vendor/AddNewAddOn";
import { AddNewSpace } from "@/components/vendor/AddNewSpace";
import { CATEGORY_LABELS, formatRupiah } from "@/lib/constants";
import { spacesService } from "@/service/spaces.service";
import { vendorService } from "@/service/vendor.service";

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
  const queryClient = useQueryClient();
  const [selectedSpaceId, setSelectedSpaceId] = useState<string>("");
  const [isAddSpaceOpen, setIsAddSpaceOpen] = useState(false);
  const [editingSpace, setEditingSpace] = useState<SpaceSummaryDto | null>(
    null,
  );

  const venuesQuery = useQuery({
    queryKey: ["vendor", "venues"],
    queryFn: () => vendorService.getVenues(),
  });

  const spacesQuery = useQuery({
    queryKey: ["vendor", "spaces"],
    queryFn: () => vendorService.getSpaces(),
  });

  const spaces = spacesQuery.data ?? [];
  const selectedSpace =
    spaces.find((s) => s.id === selectedSpaceId) ?? spaces[0] ?? null;

  const spaceDetailQuery = useQuery({
    queryKey: ["spaces", "detail", selectedSpace?.slug ?? ""],
    queryFn: () => spacesService.getSpaceBySlug(selectedSpace!.slug),
    enabled: Boolean(selectedSpace?.slug),
  });

  const currentAddons = spaceDetailQuery.data?.additionalItems ?? [];

  const createSpaceMutation = useMutation({
    mutationFn: (payload: CreateSpaceRequest) =>
      vendorService.createSpace(payload),
    onSuccess: (created) => {
      setSelectedSpaceId(created.id);
      toast.success(`Ruangan "${created.name}" berhasil ditambahkan.`);
      void queryClient.invalidateQueries({ queryKey: ["vendor"] });
    },
    onError: (err) => {
      toast.error(
        err instanceof Error ? err.message : "Gagal menambahkan ruangan.",
      );
    },
  });

  const updateSpaceMutation = useMutation({
    mutationFn: ({
      spaceId,
      payload,
    }: {
      spaceId: string;
      payload: UpdateSpaceRequest;
    }) => vendorService.updateSpace(spaceId, payload),
    onSuccess: (updated) => {
      toast.success(`Ruangan "${updated.name}" berhasil diperbarui.`);
      void queryClient.invalidateQueries({ queryKey: ["vendor"] });
      void queryClient.invalidateQueries({ queryKey: ["spaces"] });
    },
    onError: (err) => {
      toast.error(
        err instanceof Error ? err.message : "Gagal memperbarui ruangan.",
      );
    },
  });

  const addAddonMutation = useMutation({
    mutationFn: ({
      spaceId,
      payload,
    }: {
      spaceId: string;
      payload: CreateAddOnRequest;
    }) => vendorService.createAddOn(spaceId, payload),
    onSuccess: () => {
      toast.success("Alat tambahan berhasil disimpan.");
      void queryClient.invalidateQueries({ queryKey: ["spaces", "detail"] });
    },
    onError: (err) => {
      toast.error(
        err instanceof Error ? err.message : "Gagal menambah alat tambahan.",
      );
    },
  });

  const removeAddonMutation = useMutation({
    mutationFn: (addonId: string) => vendorService.deleteAddOn(addonId),
    onSuccess: () => {
      toast.success("Alat tambahan dihapus.");
      void queryClient.invalidateQueries({ queryKey: ["spaces", "detail"] });
    },
    onError: (err) => {
      toast.error(
        err instanceof Error ? err.message : "Gagal menghapus alat tambahan.",
      );
    },
  });

  return (
    <main className="max-w-7xl mx-auto px-6 py-8 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-(--border-subtle)">
        <div>
          <h1 className="text-2xl font-bold tracking-[-0.02em] text-(--text-primary)">
            Manajemen Unit Ruangan &amp; Alat Tambahan
          </h1>
          <p className="text-[13px] text-(--text-muted) mt-1">
            Kelola daftar ruangan venue beserta katalog perlengkapan sewa
            tambahan (Additional Items).
          </p>
        </div>
        <Button
          type="button"
          onClick={() => setIsAddSpaceOpen(true)}
          className="min-h-10 px-4 text-xs font-semibold self-start md:self-auto"
        >
          <Plus className="size-3.5" aria-hidden="true" />
          Tambah Unit Ruang
        </Button>
      </div>

      <DataState
        isLoading={spacesQuery.isLoading}
        isError={spacesQuery.isError}
        error={spacesQuery.error}
        data={spaces}
        isEmpty={(items) => items.length === 0}
        onRetry={() => void spacesQuery.refetch()}
        loadingFallback={
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <Skeleton className="lg:col-span-5 h-64 rounded-lg" />
            <Skeleton className="lg:col-span-7 h-64 rounded-lg" />
          </div>
        }
        emptyFallback={
          <EmptyState
            title="Belum ada unit ruangan terdaftar."
            description="Tambahkan unit ruangan pertama Anda untuk mulai menerima booking."
          />
        }
      >
        {(items) => (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-5 space-y-3">
              {items.map((space) => {
                const isSelected = selectedSpace?.id === space.id;
                return (
                  <Card
                    key={space.id}
                    onClick={() => setSelectedSpaceId(space.id)}
                    className={`p-4 cursor-pointer transition ${
                      isSelected
                        ? "border-2 border-(--text-primary)"
                        : "hover:border-(--text-muted)"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-semibold text-(--text-primary)">
                            {space.name}
                          </span>
                          <Badge variant={SPACE_STATUS_VARIANT[space.status]}>
                            {SPACE_STATUS_LABELS[space.status]}
                          </Badge>
                        </div>
                        <p className="text-xs text-(--text-muted) mt-1">
                          {CATEGORY_LABELS[space.category]} • Maks.{" "}
                          {space.capacity} org •{" "}
                          {formatRupiah(space.pricePerHour)}/jam
                        </p>
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={(e) => {
                          e.stopPropagation();
                          setEditingSpace(space);
                        }}
                        className="h-8 px-2.5 text-xs"
                      >
                        <Pencil className="size-3.5" aria-hidden="true" />
                      </Button>
                    </div>
                  </Card>
                );
              })}
            </div>

            <Card className="lg:col-span-7 p-6 space-y-5">
              {selectedSpace ? (
                <>
                  <div className="pb-4 border-b border-(--border-subtle)">
                    <h2 className="text-base font-semibold text-(--text-primary)">
                      Alat &amp; Layanan Tambahan — {selectedSpace.name}
                    </h2>
                    <p className="text-xs text-(--text-muted) mt-0.5">
                      Item di bawah ini akan tampil sebagai add-on opsional saat
                      penyewa memesan ruangan.
                    </p>
                  </div>

                  {spaceDetailQuery.isLoading ? (
                    <Skeleton className="h-24 w-full rounded" />
                  ) : currentAddons.length === 0 ? (
                    <p className="text-xs text-(--text-muted)">
                      Belum ada alat tambahan untuk ruangan ini.
                    </p>
                  ) : (
                    <div className="divide-y divide-(--border-subtle)">
                      {currentAddons.map((item) => (
                        <div
                          key={item.id}
                          className="py-3 flex items-center justify-between gap-3"
                        >
                          <div>
                            <div className="text-sm font-medium text-(--text-primary)">
                              {item.name}
                            </div>
                            <div className="text-xs text-(--text-muted)">
                              {formatRupiah(item.price)} /{" "}
                              {item.pricingUnit === "PER_HOUR"
                                ? "jam"
                                : "sesi"}{" "}
                              • Maks. {item.maxQty} unit
                            </div>
                          </div>
                          <Button
                            type="button"
                            variant="outline"
                            disabled={removeAddonMutation.isPending}
                            onClick={() => removeAddonMutation.mutate(item.id)}
                            className="h-8 px-2.5 text-xs text-(--status-danger-text)"
                          >
                            <Trash2 className="size-3.5" aria-hidden="true" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}

                  <AddNewAddOn
                    isSubmitting={addAddonMutation.isPending}
                    onAddAddon={async (payload) => {
                      await addAddonMutation.mutateAsync({
                        spaceId: selectedSpace.id,
                        payload,
                      });
                    }}
                  />
                </>
              ) : null}
            </Card>
          </div>
        )}
      </DataState>

      <AddNewSpace
        open={isAddSpaceOpen}
        onOpenChange={setIsAddSpaceOpen}
        venues={venuesQuery.data ?? []}
        onCreateSpace={async (payload) => {
          await createSpaceMutation.mutateAsync(payload);
        }}
      />

      <AddNewSpace
        open={editingSpace !== null}
        onOpenChange={(open) => {
          if (!open) setEditingSpace(null);
        }}
        venues={venuesQuery.data ?? []}
        initialSpace={editingSpace}
        onUpdateSpace={async (spaceId, payload) => {
          await updateSpaceMutation.mutateAsync({ spaceId, payload });
        }}
      />
    </main>
  );
}
