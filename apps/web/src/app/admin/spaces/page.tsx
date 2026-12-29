"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import type { SpaceStatus } from "@aurora/types";
import {
  DataState,
  EmptyState,
  PaginationControls,
} from "@aurora/ui/components/data-state";
import { Badge } from "@aurora/ui/components/ui/badge";
import { Button } from "@aurora/ui/components/ui/button";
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
import { toast } from "@aurora/ui/components/ui/toast";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Search } from "lucide-react";
import { useDebounce } from "@/hooks/useDebounce";
import { formatCurrencyRp } from "@/lib/format";
import { adminService } from "@/service/admin.service";

type StatusFilter = "ALL" | SpaceStatus;

const STATUS_BADGE: Record<SpaceStatus, "success" | "warning" | "destructive"> =
  {
    APPROVED: "success",
    PENDING_REVIEW: "warning",
    REJECTED: "destructive",
  };

export default function AdminSpacesPage() {
  const locale = useLocale();
  const t = useTranslations("admin.spaces");
  const tCategory = useTranslations("enums.spaceCategory");
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebounce(search, 300);

  const spacesQuery = useQuery({
    queryKey: [
      "admin",
      "spaces",
      { status: statusFilter, search: debouncedSearch, page },
    ],
    queryFn: () =>
      adminService.getSpaces({
        ...(statusFilter !== "ALL" ? { status: statusFilter } : {}),
        ...(debouncedSearch.trim() ? { search: debouncedSearch.trim() } : {}),
        page,
        per_page: 20,
      }),
  });

  const moderateMutation = useMutation({
    mutationFn: ({
      id,
      status,
    }: {
      id: string;
      status: "APPROVED" | "REJECTED";
    }) => adminService.moderateSpace(id, { status }),
    onSuccess: (updated) => {
      toast.success(
        t("toasts.updated", { name: updated.name, status: updated.status }),
      );
      void queryClient.invalidateQueries({ queryKey: ["admin", "spaces"] });
      void queryClient.invalidateQueries({ queryKey: ["admin", "dashboard"] });
    },
    onError: (err) => {
      toast.error(
        err instanceof Error ? err.message : t("toasts.updateError"),
      );
    },
  });

  const spaces = spacesQuery.data?.items ?? [];
  const pagination = spacesQuery.data?.pagination;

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
          {(["ALL", "PENDING_REVIEW", "APPROVED", "REJECTED"] as const).map(
            (st) => (
              <button
                key={st}
                type="button"
                onClick={() => {
                  setStatusFilter(st);
                  setPage(1);
                }}
                className={`min-h-10 px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer ${
                  statusFilter === st
                    ? "bg-(--text-primary) text-(--bg-surface)"
                    : "bg-(--bg-subtle) text-(--text-secondary)"
                }`}
              >
                {st === "ALL" ? t("filterAll") : st}
              </button>
            ),
          )}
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
        isLoading={spacesQuery.isLoading}
        isError={spacesQuery.isError}
        error={spacesQuery.error}
        data={spaces}
        isEmpty={(items) => items.length === 0}
        onRetry={() => void spacesQuery.refetch()}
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
                    <TableHead>{t("table.space")}</TableHead>
                    <TableHead>{t("table.category")}</TableHead>
                    <TableHead>{t("table.venueCity")}</TableHead>
                    <TableHead>{t("table.rate")}</TableHead>
                    <TableHead>{t("table.status")}</TableHead>
                    <TableHead className="text-right">
                      {t("table.actions")}
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {items.map((space) => (
                    <TableRow key={space.id}>
                      <TableCell className="font-medium">{space.name}</TableCell>
                      <TableCell className="text-xs">
                        {tCategory(space.category)}
                      </TableCell>
                      <TableCell className="text-xs text-(--text-muted)">
                        {space.venue.name} • {space.venue.city}
                      </TableCell>
                      <TableCell className="font-mono-tabular">
                        {formatCurrencyRp(space.pricePerHour, locale)}
                      </TableCell>
                      <TableCell>
                        <Badge variant={STATUS_BADGE[space.status]}>
                          {space.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right space-x-2">
                        {space.status !== "APPROVED" && (
                          <Button
                            type="button"
                            disabled={moderateMutation.isPending}
                            onClick={() =>
                              moderateMutation.mutate({
                                id: space.id,
                                status: "APPROVED",
                              })
                            }
                            className="h-8 px-2.5 text-xs"
                          >
                            {t("approve")}
                          </Button>
                        )}
                        {space.status !== "REJECTED" && (
                          <Button
                            type="button"
                            variant="outline"
                            disabled={moderateMutation.isPending}
                            onClick={() =>
                              moderateMutation.mutate({
                                id: space.id,
                                status: "REJECTED",
                              })
                            }
                            className="h-8 px-2.5 text-xs text-(--status-danger-text)"
                          >
                            {t("reject")}
                          </Button>
                        )}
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
