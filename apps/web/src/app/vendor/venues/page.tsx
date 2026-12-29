"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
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
import { formatLocalizedDate } from "@/lib/format";
import { vendorService } from "@/service/vendor.service";

export default function VendorVenuesPage() {
  const locale = useLocale();
  const t = useTranslations("vendorVenues");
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
      toast.success(t("toasts.created", { name: created.name }));
      void queryClient.invalidateQueries({ queryKey: ["vendor"] });
    },
    onError: (err) => {
      toast.error(
        err instanceof Error ? err.message : t("toasts.createError"),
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
      toast.success(t("toasts.updated", { name: updated.name }));
      void queryClient.invalidateQueries({ queryKey: ["vendor"] });
      void queryClient.invalidateQueries({ queryKey: ["spaces"] });
    },
    onError: (err) => {
      toast.error(
        err instanceof Error ? err.message : t("toasts.updateError"),
      );
    },
  });

  const deleteVenueMutation = useMutation({
    mutationFn: (venueId: string) => vendorService.deleteVenue(venueId),
    onSuccess: () => {
      toast.success(t("toasts.deleted"));
      void queryClient.invalidateQueries({ queryKey: ["vendor"] });
      void queryClient.invalidateQueries({ queryKey: ["spaces"] });
    },
    onError: (err) => {
      toast.error(
        err instanceof Error ? err.message : t("toasts.deleteError"),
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
            {t("title")}
          </h1>
          <p className="text-[13px] text-(--text-muted) mt-1">
            {t("subtitle")}
          </p>
        </div>
        <Button
          type="button"
          onClick={() => setIsAddVenueOpen(true)}
          className="min-h-10 px-4 text-xs font-semibold self-start md:self-auto"
        >
          <Plus className="size-3.5" aria-hidden="true" />
          {t("addVenue")}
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
            title={t("emptyTitle")}
            description={t("emptyDesc")}
            action={
              <Button
                type="button"
                onClick={() => setIsAddVenueOpen(true)}
                className="min-h-10 px-4 text-xs font-semibold"
              >
                <Plus className="size-3.5" aria-hidden="true" />
                {t("addVenue")}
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
                        {venue.isVerified ? t("verified") : t("pending")}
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
                      {t("spaceUnits")} •{" "}
                      {formatLocalizedDate(venue.createdAt, locale)}
                    </div>

                    <div className="flex items-center gap-1">
                      <Button
                        type="button"
                        size="icon-sm"
                        variant="outline"
                        aria-label={t("editAria", { name: venue.name })}
                        onClick={() => setEditingVenue(venue)}
                      >
                        <Pencil className="size-3.5" aria-hidden="true" />
                      </Button>
                      <Button
                        type="button"
                        size="icon-sm"
                        variant="ghost"
                        aria-label={t("deleteAria", { name: venue.name })}
                        disabled={deleteVenueMutation.isPending}
                        onClick={() => {
                          if (
                            window.confirm(
                              t("deleteConfirm", { name: venue.name }),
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
