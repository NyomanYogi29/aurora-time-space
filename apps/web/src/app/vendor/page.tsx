"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import type {
  CreateSpaceRequest,
  CreateVenueRequest,
  SpaceStatus,
} from "@aurora/types";
import { DataState, EmptyState } from "@aurora/ui/components/data-state";
import { Badge } from "@aurora/ui/components/ui/badge";
import { Button } from "@aurora/ui/components/ui/button";
import { Card } from "@aurora/ui/components/ui/card";
import { Skeleton } from "@aurora/ui/components/ui/skeleton";
import { toast } from "@aurora/ui/components/ui/toast";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Building2, Plus } from "lucide-react";
import { AddNewSpace } from "@/components/vendor/AddNewSpace";
import { AddNewVenue } from "@/components/vendor/AddNewVenue";
import { ETicketSubmissionForm } from "@/components/vendor/eTicketSubmissionForm";
import { formatCurrencyRp, formatLocalizedDate } from "@/lib/format";
import { vendorService } from "@/service/vendor.service";

const SUBMISSION_STATUS_VARIANT: Record<
  SpaceStatus,
  "success" | "warning" | "destructive"
> = {
  APPROVED: "success",
  PENDING_REVIEW: "warning",
  REJECTED: "destructive",
};

export default function VendorDashboardPage() {
  const locale = useLocale();
  const t = useTranslations("vendorOverview");
  const queryClient = useQueryClient();
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isAddVenueOpen, setIsAddVenueOpen] = useState(false);

  const dashboardQuery = useQuery({
    queryKey: ["vendor", "dashboard"],
    queryFn: () => vendorService.getDashboard(),
  });

  const venuesQuery = useQuery({
    queryKey: ["vendor", "venues"],
    queryFn: () => vendorService.getVenues(),
  });

  const spacesQuery = useQuery({
    queryKey: ["vendor", "spaces"],
    queryFn: () => vendorService.getSpaces(),
  });

  const bookingsQuery = useQuery({
    queryKey: ["vendor", "bookings", { status: "CONFIRMED", per_page: 20 }],
    queryFn: () =>
      vendorService.getBookings({ status: "CONFIRMED", per_page: 20 }),
  });

  const createVenueMutation = useMutation({
    mutationFn: (payload: CreateVenueRequest) =>
      vendorService.createVenue(payload),
    onSuccess: (created) => {
      toast.success(t("toasts.venueAdded", { name: created.name }));
      void queryClient.invalidateQueries({ queryKey: ["vendor"] });
    },
    onError: (err) => {
      toast.error(
        err instanceof Error ? err.message : t("toasts.venueAddError"),
      );
    },
  });

  const createSpaceMutation = useMutation({
    mutationFn: (payload: CreateSpaceRequest) =>
      vendorService.createSpace(payload),
    onSuccess: (created) => {
      toast.success(t("toasts.spaceSubmitted", { name: created.name }));
      void queryClient.invalidateQueries({ queryKey: ["vendor"] });
    },
    onError: (err) => {
      toast.error(
        err instanceof Error ? err.message : t("toasts.spaceSubmitError"),
      );
    },
  });

  const handleVerifyCode = async (code: string): Promise<boolean> => {
    const cleaned = code.trim().toUpperCase();
    if (!cleaned) {
      toast.error(t("toasts.enterCodeFirst"));
      return false;
    }

    try {
      const verified = await vendorService.verifyTicket({
        bookingCode: cleaned,
      });
      toast.success(
        t("toasts.checkInSuccess", {
          code: verified.bookingCode,
          spaceName: verified.spaceName,
        }),
      );
      void queryClient.invalidateQueries({ queryKey: ["vendor"] });
      return true;
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : t("toasts.checkInError"),
      );
      return false;
    }
  };

  const stats = dashboardQuery.data;
  const venues = venuesQuery.data ?? [];
  const spaces = spacesQuery.data ?? [];
  const confirmedBookings = bookingsQuery.data?.items ?? [];

  return (
    <main className="max-w-7xl mx-auto px-6 py-8 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-(--border-subtle)">
        <div>
          <h1 className="text-2xl font-bold tracking-[-0.02em] text-(--text-primary)">
            {t("title")}
          </h1>
          <p className="text-[13px] text-(--text-muted) mt-1">
            {venues.length > 0
              ? t("activeVenues", {
                  names: venues.map((v) => v.name).join(", "),
                })
              : t("subtitleFallback")}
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
            onClick={() => setIsAddModalOpen(true)}
            disabled={venues.length === 0}
            className="min-h-10 px-4 text-xs font-semibold"
          >
            <Plus className="size-3.5" aria-hidden="true" />
            {t("addSpace")}
          </Button>
        </div>
      </div>

      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="p-5 border-2 border-(--text-primary)">
          <div className="text-xs font-semibold text-(--text-primary)">
            {t("stats.activeBookings")}
          </div>
          <div className="text-2xl font-bold font-mono-tabular text-(--text-primary) mt-1">
            {stats?.activeBookings ?? confirmedBookings.length}{" "}
            <span className="text-xs font-normal text-(--text-muted)">
              {t("stats.confirmedSessions")}
            </span>
          </div>
        </Card>

        <Card className="p-5 bg-(--bg-subtle)/50">
          <div className="text-xs text-(--text-muted)">
            {t("stats.confirmedRevenue")}
          </div>
          <div className="text-2xl font-bold font-mono-tabular text-(--text-primary) mt-1">
            {formatCurrencyRp(stats?.confirmedRevenue ?? 0, locale)}
          </div>
        </Card>

        <Card className="p-5 bg-(--bg-subtle)/50">
          <div className="text-xs text-(--text-muted)">
            {t("stats.registeredSpaces")}
          </div>
          <div className="text-2xl font-bold font-mono-tabular text-(--text-primary) mt-1">
            {stats?.totalSpaces ?? spaces.length}{" "}
            <span className="text-xs font-normal text-(--text-muted)">
              {t("stats.liveSpaces", { count: stats?.approvedSpaces ?? 0 })}
            </span>
          </div>
        </Card>
      </section>

      <ETicketSubmissionForm onVerifyCode={handleVerifyCode} />

      <section className="space-y-4">
        <h2 className="text-base font-semibold text-(--text-primary)">
          {t("checkInSectionTitle")}
        </h2>

        <DataState
          isLoading={bookingsQuery.isLoading}
          isError={bookingsQuery.isError}
          error={bookingsQuery.error}
          data={confirmedBookings}
          isEmpty={(items) => items.length === 0}
          onRetry={() => void bookingsQuery.refetch()}
          loadingFallback={
            <div className="space-y-3">
              <Skeleton className="h-24 w-full rounded-lg" />
              <Skeleton className="h-24 w-full rounded-lg" />
            </div>
          }
          emptyFallback={
            <Card className="p-4">
              <EmptyState
                title={t("emptyCheckInTitle")}
                description={t("emptyCheckInDesc")}
              />
            </Card>
          }
        >
          {(items) => (
            <div className="space-y-3">
              {items.map((item) => {
                const firstSlot = item.slots[0]?.startTime ?? "-";
                const lastSlot =
                  item.slots[item.slots.length - 1]?.endTime ?? "-";

                return (
                  <Card
                    key={item.id}
                    className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono-tabular text-xs font-bold text-(--text-primary)">
                          #{item.bookingCode}
                        </span>
                        <Badge variant="success">{t("confirmedBadge")}</Badge>
                      </div>
                      <h3 className="text-sm font-semibold text-(--text-primary)">
                        {item.spaceName}
                      </h3>
                      <p className="text-xs text-(--text-muted)">
                        {formatLocalizedDate(item.bookingDate, locale)} •{" "}
                        {firstSlot} – {lastSlot}{" "}
                        {t("hours", { count: item.slots.length })}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="font-mono-tabular text-sm font-bold text-(--text-primary)">
                        {formatCurrencyRp(item.grandTotal, locale)}
                      </span>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => void handleVerifyCode(item.bookingCode)}
                        className="min-h-10 text-xs font-semibold"
                      >
                        {t("checkInNow")}
                      </Button>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </DataState>
      </section>

      {spaces.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-base font-semibold text-(--text-primary)">
            {t("spaceStatusTitle")}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {spaces.map((space) => (
              <Card key={space.id} className="p-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-(--text-primary) line-clamp-1">
                    {space.name}
                  </span>
                  <Badge variant={SUBMISSION_STATUS_VARIANT[space.status]}>
                    {t(`status.${space.status}`)}
                  </Badge>
                </div>
                <p className="text-xs text-(--text-muted)">
                  {space.venue.name} •{" "}
                  {formatCurrencyRp(space.pricePerHour, locale)}
                  {t("perHour")}
                </p>
              </Card>
            ))}
          </div>
        </section>
      )}

      <AddNewVenue
        open={isAddVenueOpen}
        onOpenChange={setIsAddVenueOpen}
        onCreateVenue={async (payload) => {
          await createVenueMutation.mutateAsync(payload);
        }}
      />

      <AddNewSpace
        open={isAddModalOpen}
        onOpenChange={setIsAddModalOpen}
        venues={venues}
        onCreateSpace={async (payload) => {
          await createSpaceMutation.mutateAsync(payload);
        }}
      />
    </main>
  );
}
