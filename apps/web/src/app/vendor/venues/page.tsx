"use client";

import { useState } from "react";
import type {
  CreateVenueRequest,
  UpdateVenueRequest,
  VenueDto,
} from "@aurora/types";
import { DataState, EmptyState } from "@aurora/ui/components/data-state";
import { Badge } from "@aurora/ui/components/ui/badge";
import { Button } from "@aurora/ui/components/ui/button";
import { Card } from "@aurora/ui/components/ui/card";
import { Skeleton } from "@aurora/ui/components/ui/skeleton";
import { toast } from "@aurora/ui/components/ui/toast";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Building2, MapPin, Pencil, Plus, Trash2 } from "lucide-react";
import { AddNewVenue } from "@/components/vendor/AddNewVenue";
import { formatDateId } from "@/lib/constants";
import { vendorService } from "@/service/vendor.service";

export default function VendorVenuesPage() {
  const queryClient = useQueryClient();
  const [isAddVenueOpen, setIsAddVenueOpen] = useState(false);
  const [editingVenue, setEditingVenue] = useState<VenueDto | null>(null);

  const venuesQuery = useQuery({
    queryKey: ["vendor", "venues"],
    queryFn: () => vendorService.getVenues(),
  });

  const spacesQuery = useQuery({
    queryKey: ["vendor", "spaces"],
    queryFn: () => vendorService.getSpaces(),
  });

  const createVenueMutation = useMutation({
    mutationFn: (payload: CreateVenueRequest) =>
      vendorService.createVenue(payload),
    onSuccess: (created) => {
      toast.success(`Venue "${created.name}" berhasil ditambahkan.`);
      void queryClient.invalidateQueries({ queryKey: ["vendor"] });
    },
    onError: (err) => {
      toast.error(
        err instanceof Error ? err.message : "Gagal menambahkan venue.",
      );
    },
  });

  const updateVenueMutation = useMutation({
    mutationFn: ({
      venueId,
      payload,
    }: {
      venueId: string;
      payload: UpdateVenueRequest;
    }) => vendorService.updateVenue(venueId, payload),
    onSuccess: (updated) => {
      toast.success(`Venue "${updated.name}" berhasil diperbarui.`);
      void queryClient.invalidateQueries({ queryKey: ["vendor"] });
      void queryClient.invalidateQueries({ queryKey: ["spaces"] });
    },
    onError: (err) => {
      toast.error(
        err instanceof Error ? err.message : "Gagal memperbarui venue.",
      );
    },
  });

  const deleteVenueMutation = useMutation({
    mutationFn: (venueId: string) => vendorService.deleteVenue(venueId),
    onSuccess: () => {
      toast.success("Venue berhasil dihapus.");
      void queryClient.invalidateQueries({ queryKey: ["vendor"] });
      void queryClient.invalidateQueries({ queryKey: ["spaces"] });
    },
    onError: (err) => {
      toast.error(
        err instanceof Error ? err.message : "Gagal menghapus venue.",
      );
    },
  });

  const spaces = spacesQuery.data ?? [];
  const spaceCountByVenue = new Map<string, number>();
  for (const space of spaces) {
    spaceCountByVenue.set(
      space.venue.id,
      (spaceCountByVenue.get(space.venue.id) ?? 0) + 1,
    );
  }

  return (
    <main className="max-w-7xl mx-auto px-6 py-8 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-(--border-subtle)">
        <div>
          <h1 className="text-2xl font-bold tracking-[-0.02em] text-(--text-primary)">
            Manajemen Lokasi &amp; Venue
          </h1>
          <p className="text-[13px] text-(--text-muted) mt-1">
            Kelola seluruh lokasi atau gedung usaha yang Anda miliki. Satu akun
            vendor dapat mengelola banyak venue.
          </p>
        </div>
        <Button
          type="button"
          onClick={() => setIsAddVenueOpen(true)}
          className="min-h-10 px-4 text-xs font-semibold self-start md:self-auto"
        >
          <Plus className="size-3.5" aria-hidden="true" />
          Tambah Venue
        </Button>
      </div>

      <DataState
        isLoading={venuesQuery.isLoading}
        isError={venuesQuery.isError}
        error={venuesQuery.error}
        data={venuesQuery.data ?? []}
        isEmpty={(items) => items.length === 0}
        onRetry={() => void venuesQuery.refetch()}
        loadingFallback={
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <Skeleton className="h-44 rounded-lg" />
            <Skeleton className="h-44 rounded-lg" />
            <Skeleton className="h-44 rounded-lg" />
          </div>
        }
        emptyFallback={
          <EmptyState
            icon={<Building2 className="size-6" />}
            title="Belum ada venue terdaftar."
            description="Tambahkan venue pertama Anda agar dapat mengajukan unit ruangan."
            action={
              <Button
                type="button"
                onClick={() => setIsAddVenueOpen(true)}
                className="min-h-10 px-4 text-xs font-semibold"
              >
                <Plus className="size-3.5" aria-hidden="true" />
                Tambah Venue
              </Button>
            }
          />
        }
      >
        {(items) => (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {items.map((venue) => {
              const totalSpaces = spaceCountByVenue.get(venue.id) ?? 0;
              return (
                <Card
                  key={venue.id}
                  className="p-5 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <h2 className="text-sm font-semibold text-(--text-primary)">
                        {venue.name}
                      </h2>
                      <Badge variant={venue.isVerified ? "success" : "warning"}>
                        {venue.isVerified ? "Terverifikasi" : "Pending"}
                      </Badge>
                    </div>

                    <div className="flex items-start gap-1.5 text-xs text-(--text-secondary)">
                      <MapPin
                        className="size-3.5 mt-0.5 shrink-0 text-(--text-muted)"
                        aria-hidden="true"
                      />
                      <span>
                        {venue.city} — {venue.address}
                      </span>
                    </div>

                    {venue.description && (
                      <p className="text-xs text-(--text-muted) line-clamp-2">
                        {venue.description}
                      </p>
                    )}
                  </div>

                  <div className="pt-3 border-t border-(--border-subtle) flex items-center justify-between gap-2">
                    <div className="text-[11px] text-(--text-muted)">
                      <span className="font-mono-tabular font-semibold text-(--text-primary)">
                        {totalSpaces}
                      </span>{" "}
                      unit ruang • {formatDateId(venue.createdAt)}
                    </div>

                    <div className="flex items-center gap-1">
                      <Button
                        type="button"
                        size="icon-sm"
                        variant="outline"
                        aria-label={`Edit ${venue.name}`}
                        onClick={() => setEditingVenue(venue)}
                      >
                        <Pencil className="size-3.5" aria-hidden="true" />
                      </Button>
                      <Button
                        type="button"
                        size="icon-sm"
                        variant="ghost"
                        aria-label={`Hapus ${venue.name}`}
                        disabled={deleteVenueMutation.isPending}
                        onClick={() => {
                          if (
                            window.confirm(
                              `Hapus venue "${venue.name}"? Semua unit ruangan di venue ini juga akan terhapus.`,
                            )
                          ) {
                            deleteVenueMutation.mutate(venue.id);
                          }
                        }}
                        className="text-(--text-muted) hover:text-(--status-error-text)"
                      >
                        <Trash2 className="size-3.5" aria-hidden="true" />
                      </Button>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </DataState>

      <AddNewVenue
        open={isAddVenueOpen}
        onOpenChange={setIsAddVenueOpen}
        onCreateVenue={async (payload) => {
          await createVenueMutation.mutateAsync(payload);
        }}
      />

      <AddNewVenue
        open={editingVenue !== null}
        onOpenChange={(open) => {
          if (!open) setEditingVenue(null);
        }}
        initialVenue={editingVenue}
        onUpdateVenue={async (venueId, payload) => {
          await updateVenueMutation.mutateAsync({ venueId, payload });
        }}
      />
    </main>
  );
}
