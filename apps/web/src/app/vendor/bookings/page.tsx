"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import type { BookingStatus } from "@aurora/types";
import {
  DataState,
  EmptyState,
  PaginationControls,
} from "@aurora/ui/components/data-state";
import { Badge } from "@aurora/ui/components/ui/badge";
import { Card } from "@aurora/ui/components/ui/card";
import { Input } from "@aurora/ui/components/ui/input";
import { Skeleton } from "@aurora/ui/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@aurora/ui/components/ui/table";
import { useQuery } from "@tanstack/react-query";
import { Search } from "lucide-react";
import { useDebounce } from "@/hooks/useDebounce";
import { formatCurrencyRp, formatLocalizedDate } from "@/lib/format";
import { vendorService } from "@/service/vendor.service";

type FilterStatus = "ALL" | BookingStatus;

const BOOKING_STATUS_VARIANT: Record<
  BookingStatus,
  "success" | "warning" | "secondary" | "destructive"
> = {
  LOCKED: "warning",
  CONFIRMED: "success",
  PENDING_PAYMENT: "warning",
  COMPLETED: "secondary",
  CANCELLED: "destructive",
  EXPIRED: "destructive",
};

export default function VendorBookingsPage() {
  const locale = useLocale();
  const t = useTranslations("vendorBookings");
  const [statusFilter, setStatusFilter] = useState<FilterStatus>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebounce(searchQuery, 300);

  const bookingsQuery = useQuery({
    queryKey: [
      "vendor",
      "bookings",
      { status: statusFilter, page, per_page: 20 },
    ],
    queryFn: () =>
      vendorService.getBookings({
        ...(statusFilter !== "ALL" ? { status: statusFilter } : {}),
        page,
        per_page: 20,
      }),
  });

  const records = bookingsQuery.data?.items ?? [];
  const pagination = bookingsQuery.data?.pagination;

  const q = debouncedSearch.trim().toLowerCase();
  const filteredRecords = q
    ? records.filter(
        (rec) =>
          rec.bookingCode.toLowerCase().includes(q) ||
          rec.spaceName.toLowerCase().includes(q),
      )
    : records;

  const settledBookings = records.filter(
    (b) => b.status === "CONFIRMED" || b.status === "COMPLETED",
  );
  const grossRevenue = settledBookings.reduce(
    (sum, b) => sum + b.grandTotal,
    0,
  );
  const platformFee = Math.round(grossRevenue * 0.05);
  const netPayout = grossRevenue - platformFee;

  return (
    <main className="max-w-7xl mx-auto px-6 py-8 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-(--border-subtle)">
        <div>
          <h1 className="text-2xl font-bold tracking-[-0.02em] text-(--text-primary)">
            {t("title")}
          </h1>
          <p className="text-[13px] text-(--text-muted) mt-0.5">
            {t("subtitle")}
          </p>
        </div>
      </div>

      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="p-5">
          <div className="text-xs text-(--text-muted)">
            {t("stats.grossRevenue")}
          </div>
          <div className="text-2xl font-bold font-mono-tabular text-(--text-primary) mt-1">
            {formatCurrencyRp(grossRevenue, locale)}
          </div>
        </Card>

        <Card className="p-5">
          <div className="text-xs text-(--text-muted)">
            {t("stats.platformFee")}
          </div>
          <div className="text-2xl font-bold font-mono-tabular text-(--text-secondary) mt-1">
            − {formatCurrencyRp(platformFee, locale)}
          </div>
        </Card>

        <Card className="p-5">
          <div className="text-xs text-(--text-muted)">
            {t("stats.netPayout")}
          </div>
          <div className="text-2xl font-bold font-mono-tabular text-(--status-success-text) mt-1">
            {formatCurrencyRp(netPayout, locale)}
          </div>
        </Card>
      </section>

      <section className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              "ALL",
              "CONFIRMED",
              "PENDING_PAYMENT",
              "COMPLETED",
              "CANCELLED",
            ] as const
          ).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => {
                setStatusFilter(status);
                setPage(1);
              }}
              className={`min-h-10 px-3 py-1.5 rounded-md text-xs font-medium transition cursor-pointer ${
                statusFilter === status
                  ? "bg-(--text-primary) text-(--bg-surface)"
                  : "bg-(--bg-subtle) text-(--text-secondary) hover:text-(--text-primary)"
              }`}
            >
              {status === "ALL" ? t("filterAll") : t(`status.${status}`)}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search
            className="size-4 text-(--text-muted) absolute left-3 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <Input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t("searchPlaceholder")}
            className="pl-9"
          />
        </div>
      </section>

      <DataState
        isLoading={bookingsQuery.isLoading}
        isError={bookingsQuery.isError}
        error={bookingsQuery.error}
        data={filteredRecords}
        isEmpty={(items) => items.length === 0}
        onRetry={() => void bookingsQuery.refetch()}
        loadingFallback={<Skeleton className="h-64 w-full rounded-lg" />}
        emptyFallback={
          <EmptyState title={t("emptyTitle")} description={t("emptyDesc")} />
        }
      >
        {(items) => (
          <div className="space-y-4">
            <Card className="overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t("table.code")}</TableHead>
                    <TableHead>{t("table.space")}</TableHead>
                    <TableHead>{t("table.schedule")}</TableHead>
                    <TableHead>{t("table.total")}</TableHead>
                    <TableHead>{t("table.status")}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {items.map((rec) => {
                    const start = rec.slots[0]?.startTime ?? "-";
                    const end = rec.slots[rec.slots.length - 1]?.endTime ?? "-";
                    return (
                      <TableRow key={rec.id}>
                        <TableCell className="font-mono-tabular font-semibold">
                          #{rec.bookingCode}
                        </TableCell>
                        <TableCell>{rec.spaceName}</TableCell>
                        <TableCell className="text-xs text-(--text-muted)">
                          {formatLocalizedDate(rec.bookingDate, locale)} ({start}
                          –{end})
                        </TableCell>
                        <TableCell className="font-mono-tabular font-semibold">
                          {formatCurrencyRp(rec.grandTotal, locale)}
                        </TableCell>
                        <TableCell>
                          <Badge variant={BOOKING_STATUS_VARIANT[rec.status]}>
                            {t(`status.${rec.status}`)}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </Card>

            {pagination && pagination.total_pages > 1 ? (
              <PaginationControls
                page={pagination.current_page}
                totalPages={pagination.total_pages}
                totalItems={pagination.total}
                limit={pagination.per_page}
                onPageChange={setPage}
              />
            ) : null}
          </div>
        )}
      </DataState>
    </main>
  );
}
