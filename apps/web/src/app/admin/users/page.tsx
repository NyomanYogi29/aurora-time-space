"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import type { UserRole } from "@aurora/types";
import {
  DataState,
  EmptyState,
  PaginationControls,
} from "@aurora/ui/components/data-state";
import { Badge } from "@aurora/ui/components/ui/badge";
import { Card } from "@aurora/ui/components/ui/card";
import { Input } from "@aurora/ui/components/ui/input";
import { Select } from "@aurora/ui/components/ui/select";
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
import { formatLocalizedDate } from "@/lib/format";
import { adminService } from "@/service/admin.service";

type RoleFilter = "ALL" | UserRole;

export default function AdminUsersPage() {
  const locale = useLocale();
  const t = useTranslations("admin.users");
  const queryClient = useQueryClient();
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("ALL");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebounce(search, 300);

  const usersQuery = useQuery({
    queryKey: [
      "admin",
      "users",
      { role: roleFilter, search: debouncedSearch, page },
    ],
    queryFn: () =>
      adminService.getUsers({
        ...(roleFilter !== "ALL" ? { role: roleFilter } : {}),
        ...(debouncedSearch.trim() ? { search: debouncedSearch.trim() } : {}),
        page,
        per_page: 20,
      }),
  });

  const updateRoleMutation = useMutation({
    mutationFn: ({ id, role }: { id: string; role: UserRole }) =>
      adminService.updateUserRole(id, { role }),
    onSuccess: (updated) => {
      toast.success(
        t("toasts.updated", { name: updated.name, role: updated.role }),
      );
      void queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
    },
    onError: (err) => {
      toast.error(
        err instanceof Error ? err.message : t("toasts.updateError"),
      );
    },
  });

  const users = usersQuery.data?.items ?? [];
  const pagination = usersQuery.data?.pagination;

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
          {(["ALL", "USER", "VENDOR", "ADMIN"] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => {
                setRoleFilter(r);
                setPage(1);
              }}
              className={`min-h-10 px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer ${
                roleFilter === r
                  ? "bg-(--text-primary) text-(--bg-surface)"
                  : "bg-(--bg-subtle) text-(--text-secondary)"
              }`}
            >
              {r === "ALL" ? t("filterAll") : r}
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
        isLoading={usersQuery.isLoading}
        isError={usersQuery.isError}
        error={usersQuery.error}
        data={users}
        isEmpty={(items) => items.length === 0}
        onRetry={() => void usersQuery.refetch()}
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
                    <TableHead>{t("table.nameEmail")}</TableHead>
                    <TableHead>{t("table.phone")}</TableHead>
                    <TableHead>{t("table.verified")}</TableHead>
                    <TableHead>{t("table.registered")}</TableHead>
                    <TableHead>{t("table.role")}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {items.map((u) => (
                    <TableRow key={u.id}>
                      <TableCell>
                        <div className="text-xs font-semibold">{u.name}</div>
                        <div className="text-[11px] text-(--text-muted)">
                          {u.email}
                        </div>
                      </TableCell>
                      <TableCell className="text-xs font-mono-tabular">
                        {u.phoneNumber ? (
                          <span>{u.phoneNumber}</span>
                        ) : (
                          <span className="text-(--text-muted)">-</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={u.emailVerified ? "success" : "secondary"}
                        >
                          {u.emailVerified ? t("yes") : t("no")}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-xs text-(--text-muted)">
                        {formatLocalizedDate(u.createdAt, locale)}
                      </TableCell>
                      <TableCell>
                        <Select
                          aria-label={t("roleAria", { name: u.name })}
                          value={u.role}
                          disabled={updateRoleMutation.isPending}
                          onChange={(e) =>
                            updateRoleMutation.mutate({
                              id: u.id,
                              role: e.target.value as UserRole,
                            })
                          }
                          className="w-32 text-xs"
                        >
                          <option value="USER">USER</option>
                          <option value="VENDOR">VENDOR</option>
                          <option value="ADMIN">ADMIN</option>
                        </Select>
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
