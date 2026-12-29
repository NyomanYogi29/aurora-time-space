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
import { adminService } from "@/service/admin.service";

type StatusFilter = "ALL" | BookingStatus;

export default function AdminTransactionsPage() {
  const locale = useLocale();
  const t = useTranslations("admin.transactions");
  const [bookingStatus, setBookingStatus] = useState<StatusFilter>("ALL");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebounce(search, 300);

  const transactionsQuery = useQuery({
    queryKey: [
      "admin",
      "transactions",
      { bookingStatus, search: debouncedSearch, page },
    ],
    queryFn: () =>
      adminService.getTransactions({
        ...(bookingStatus !== "ALL" ? { bookingStatus } : {}),
        ...(debouncedSearch.trim() ? { search: debouncedSearch.trim() } : {}),
        page,
        per_page: 20,
      }),
  });

  const transactions = transactionsQuery.data?.items ?? [];
  const pagination = transactionsQuery.data?.pagination;

  return (
    <main className="max-w-7xl mx-auto px-6 py-8 space-y-6">
      <div className="pb-6 border-b border-(--border-subtle)">
        <h1 className="text-2xl font-bold tracking-[-0.02em] text-(--text-primary)">
          {t("title")}
        </h1>
        <p className="text-[13px] text-(--text-muted) mt-1">{t("subtitle")}</p>
      </div>

      <section className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              "ALL",
              "CONFIRMED",
              "PENDING_PAYMENT",
              "COMPLETED",
              "CANCELLED",
              "EXPIRED",
            ] as const
          ).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => {
                setBookingStatus(st);
                setPage(1);
              }}
              className={`min-h-10 px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer ${
                bookingStatus === st
                  ? "bg-(--text-primary) text-(--bg-surface)"
                  : "bg-(--bg-subtle) text-(--text-secondary)"
              }`}
            >
              {st === "ALL" ? t("filterAll") : st}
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
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder={t("searchPlaceholder")}
            className="pl-9"
          />
        </div>
      </section>

      <DataState
        isLoading={transactionsQuery.isLoading}
        isError={transactionsQuery.isError}
        error={transactionsQuery.error}
        data={transactions}
        isEmpty={(items) => items.length === 0}
        onRetry={() => void transactionsQuery.refetch()}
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
                    <TableHead>{t("table.customer")}</TableHead>
                    <TableHead>{t("table.spaceVenue")}</TableHead>
                    <TableHead>{t("table.total")}</TableHead>
                    <TableHead>{t("table.bookingStatus")}</TableHead>
                    <TableHead>{t("table.payment")}</TableHead>
                    <TableHead>{t("table.date")}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {items.map((tx) => (
                    <TableRow key={tx.bookingId}>
                      <TableCell className="font-mono-tabular font-semibold">
                        #{tx.bookingCode}
                      </TableCell>
                      <TableCell>
                        <div className="text-xs font-medium">
                          {tx.customerName}
                        </div>
                        <div className="text-[11px] text-(--text-muted)">
                          {tx.customerEmail}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="text-xs font-medium">
                          {tx.spaceName}
                        </div>
                        <div className="text-[11px] text-(--text-muted)">
                          {tx.venueName}
                        </div>
                      </TableCell>
                      <TableCell className="font-mono-tabular font-semibold">
                        {formatCurrencyRp(tx.grandTotal, locale)}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            tx.bookingStatus === "CONFIRMED"
                              ? "success"
                              : tx.bookingStatus === "PENDING_PAYMENT"
                                ? "warning"
                                : "secondary"
                          }
                        >
                          {tx.bookingStatus}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-xs">
                        {tx.paymentStatus ?? "-"}
                        {tx.paymentType ? ` (${tx.paymentType})` : ""}
                      </TableCell>
                      <TableCell className="text-xs text-(--text-muted)">
                        {formatLocalizedDate(tx.createdAt, locale)}
                      </TableCell>
                    </TableRow>
                  ))}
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
