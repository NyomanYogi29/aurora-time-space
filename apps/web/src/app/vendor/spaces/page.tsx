"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import type {
  CreateAddOnRequest,
  CreateSpaceRequest,
  CreateVenueRequest,
  SpaceStatus,
  SpaceSummaryDto,
  UpdateSpaceRequest,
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
import { Building2, Pencil, Plus, Trash2 } from "lucide-react";
import { AddNewAddOn } from "@/components/vendor/AddNewAddOn";
import { AddNewSpace } from "@/components/vendor/AddNewSpace";
import { AddNewVenue } from "@/components/vendor/AddNewVenue";
import { formatCurrencyRp } from "@/lib/format";
import { spacesService } from "@/service/spaces.service";
import { vendorService } from "@/service/vendor.service";

const SPACE_STATUS_VARIANT: Record<
  SpaceStatus,
  "success" | "warning" | "destructive"
> = {
  APPROVED: "success",
  PENDING_REVIEW: "warning",
  REJECTED: "destructive",
};

export default function VendorSpacesPage() {
  const locale = useLocale();
  const t = useTranslations("vendorSpaces");
  const tCategory = useTranslations("enums.spaceCategory");
  const queryClient = useQueryClient();
  const [selectedSpaceId, setSelectedSpaceId] = useState<string>("");
  const [isAddSpaceOpen, setIsAddSpaceOpen] = useState(false);
  const [isAddVenueOpen, setIsAddVenueOpen] = useState(false);
  const [editingVenue, setEditingVenue] = useState<VenueDto | null>(null);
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

  const createVenueMutation = useMutation({
    mutationFn: (payload: CreateVenueRequest) =>
      vendorService.createVenue(payload),
    onSuccess: (created) => {
      toast.success(t("toasts.venueCreated", { name: created.name }));
      void queryClient.invalidateQueries({ queryKey: ["vendor"] });
    },
    onError: (err) => {
      toast.error(
        err instanceof Error ? err.message : t("toasts.venueCreateError"),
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
      toast.success(t("toasts.venueUpdated", { name: updated.name }));
      void queryClient.invalidateQueries({ queryKey: ["vendor"] });
    },
    onError: (err) => {
      toast.error(
        err instanceof Error ? err.message : t("toasts.venueUpdateError"),
      );
    },
  });

  const createSpaceMutation = useMutation({
    mutationFn: (payload: CreateSpaceRequest) =>
      vendorService.createSpace(payload),
    onSuccess: (created) => {
      setSelectedSpaceId(created.id);
      toast.success(t("toasts.spaceCreated", { name: created.name }));
      void queryClient.invalidateQueries({ queryKey: ["vendor"] });
    },
    onError: (err) => {
      toast.error(
        err instanceof Error ? err.message : t("toasts.spaceCreateError"),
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
      toast.success(t("toasts.spaceUpdated", { name: updated.name }));
      void queryClient.invalidateQueries({ queryKey: ["vendor"] });
      void queryClient.invalidateQueries({ queryKey: ["spaces"] });
    },
    onError: (err) => {
      toast.error(
        err instanceof Error ? err.message : t("toasts.spaceUpdateError"),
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
      toast.success(t("toasts.addonSaved"));
      void queryClient.invalidateQueries({ queryKey: ["spaces", "detail"] });
    },
    onError: (err) => {
      toast.error(
        err instanceof Error ? err.message : t("toasts.addonSaveError"),
      );
    },
  });

  const removeAddonMutation = useMutation({
    mutationFn: (addonId: string) => vendorService.deleteAddOn(addonId),
    onSuccess: () => {
      toast.success(t("toasts.addonDeleted"));
      void queryClient.invalidateQueries({ queryKey: ["spaces", "detail"] });
    },
    onError: (err) => {
      toast.error(
        err instanceof Error ? err.message : t("toasts.addonDeleteError"),
      );
    },
  });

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
        <div className="flex flex-wrap items-center gap-2 self-start md:self-auto">
          <Button
            type="button"
            variant="outline"
            onClick={() => setIsAddVenueOpen(true)}
            className="min-h-10 px-4 text-xs font-semibold"
          >
            <Building2 className="size-3.5" aria-hidden="true" />
            {t("addVenue")}
          </Button>
          <Button
            type="button"
            onClick={() => setIsAddSpaceOpen(true)}
            disabled={(venuesQuery.data?.length ?? 0) === 0}
            className="min-h-10 px-4 text-xs font-semibold"
          >
            <Plus className="size-3.5" aria-hidden="true" />
            {t("addSpace")}
          </Button>
        </div>
      </div>

      <Card className="p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-(--text-primary)">
              {t("registeredVenuesTitle")}
            </h2>
            <p className="text-xs text-(--text-muted)">
              {t("registeredVenuesSubtitle")}
            </p>
          </div>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => setIsAddVenueOpen(true)}
            className="text-xs font-semibold"
          >
            <Plus className="size-3.5" aria-hidden="true" />
            {t("addVenue")}
          </Button>
        </div>

        {(venuesQuery.data?.length ?? 0) === 0 ? (
          <p className="text-xs text-(--text-muted) py-2">
            {t("noVenuesHint")}
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {(venuesQuery.data ?? []).map((venue) => (
              <div
                key={venue.id}
                className="flex items-start justify-between gap-3 rounded-lg border border-(--border-subtle) bg-(--bg-subtle)/40 p-3"
              >
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-(--text-primary) truncate">
                    {venue.name}
                  </div>
                  <div className="text-[11px] text-(--text-muted) mt-0.5 truncate">
                    {venue.city} • {venue.address}
                  </div>
                </div>
                <Button
                  type="button"
                  size="icon-sm"
                  variant="ghost"
                  aria-label={`Edit ${venue.name}`}
                  onClick={() => setEditingVenue(venue)}
                >
                  <Pencil className="size-3.5" aria-hidden="true" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </Card>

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
            title={t("emptyTitle")}
            description={t("emptyDesc")}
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
                            {t(`status.${space.status}`)}
                          </Badge>
                        </div>
                        <p className="text-xs text-(--text-muted) mt-1">
                          {tCategory(space.category)} •{" "}
                          {t("maxCapacity", { count: space.capacity })} •{" "}
                          {formatCurrencyRp(space.pricePerHour, locale)}
                          {t("perHour")}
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
                      {t("addonsHeading", { name: selectedSpace.name })}
                    </h2>
                    <p className="text-xs text-(--text-muted) mt-0.5">
                      {t("addonsSubtitle")}
                    </p>
                  </div>

                  {spaceDetailQuery.isLoading ? (
                    <Skeleton className="h-24 w-full rounded" />
                  ) : currentAddons.length === 0 ? (
                    <p className="text-xs text-(--text-muted)">
                      {t("noAddons")}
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
                              {formatCurrencyRp(item.price, locale)} /{" "}
                              {item.pricingUnit === "PER_HOUR"
                                ? t("unitHour")
                                : t("unitSession")}{" "}
                              • {t("maxQty", { count: item.maxQty })}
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
