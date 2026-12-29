"use client";

import { useState, type FormEvent } from "react";
import { useLocale, useTranslations } from "next-intl";
import type { AdminVenueDto, UpdateAdminVenueRequest } from "@aurora/types";
import {
  DataState,
  EmptyState,
  PaginationControls,
} from "@aurora/ui/components/data-state";
import { Badge } from "@aurora/ui/components/ui/badge";
import { Button } from "@aurora/ui/components/ui/button";
import { Card } from "@aurora/ui/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@aurora/ui/components/ui/dialog";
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
import { Check, Pencil, Search, ShieldOff, Trash2 } from "lucide-react";
import { useDebounce } from "@/hooks/useDebounce";
import { formatLocalizedDate } from "@/lib/format";
import { adminService } from "@/service/admin.service";

type VerificationFilter = "ALL" | "false" | "true";

interface EditVenueDialogProps {
  venue: AdminVenueDto | null;
  onOpenChange: (open: boolean) => void;
  onSave: (id: string, payload: UpdateAdminVenueRequest) => Promise<void>;
}

function EditVenueDialog({ venue, onOpenChange, onSave }: EditVenueDialogProps) {
  const t = useTranslations("admin.venues.dialog");
  const tCommon = useTranslations("common");
  const syncKey = venue?.id ?? "closed";
  const [prevSyncKey, setPrevSyncKey] = useState(syncKey);

  const [name, setName] = useState(venue?.name ?? "");
  const [city, setCity] = useState(venue?.city ?? "");
  const [address, setAddress] = useState(venue?.address ?? "");
  const [description, setDescription] = useState(venue?.description ?? "");
  const [isVerified, setIsVerified] = useState(venue?.isVerified ?? false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (syncKey !== prevSyncKey) {
    setPrevSyncKey(syncKey);
    if (venue) {
      setName(venue.name);
      setCity(venue.city);
      setAddress(venue.address);
      setDescription(venue.description ?? "");
      setIsVerified(venue.isVerified);
    }
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (
      !venue ||
      !name.trim() ||
      !city.trim() ||
      !address.trim() ||
      isSubmitting
    ) {
      return;
    }

    setIsSubmitting(true);
    try {
      await onSave(venue.id, {
        name: name.trim(),
        city: city.trim(),
        address: address.trim(),
        description: description.trim() ? description.trim() : null,
        isVerified,
      });
      onOpenChange(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={venue !== null} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <form onSubmit={handleSubmit} className="space-y-4">
          <DialogHeader>
            <DialogTitle>{t("title")}</DialogTitle>
            <DialogDescription>{t("desc")}</DialogDescription>
          </DialogHeader>

          <div className="space-y-1.5">
            <label
              htmlFor="admin-venue-name"
              className="block text-xs font-medium text-(--text-primary)"
            >
              {t("nameLabel")}
            </label>
            <Input
              id="admin-venue-name"
              type="text"
              required
              minLength={2}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="admin-venue-city"
              className="block text-xs font-medium text-(--text-primary)"
            >
              {t("cityLabel")}
            </label>
            <Input
              id="admin-venue-city"
              type="text"
              required
              minLength={2}
              value={city}
              onChange={(e) => setCity(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="admin-venue-address"
              className="block text-xs font-medium text-(--text-primary)"
            >
              {t("addressLabel")}
            </label>
            <Input
              id="admin-venue-address"
              type="text"
              required
              minLength={5}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="admin-venue-desc"
              className="block text-xs font-medium text-(--text-primary)"
            >
              {t("descLabel")}
            </label>
            <textarea
              id="admin-venue-desc"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2 text-[13px] rounded-lg border border-(--border-subtle) bg-(--bg-canvas) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--text-primary)"
            />
          </div>

          <label className="flex items-center gap-2 text-xs font-medium text-(--text-primary) cursor-pointer">
            <input
              type="checkbox"
              checked={isVerified}
              onChange={(e) => setIsVerified(e.target.checked)}
              className="h-4 w-4 rounded border-(--border-subtle)"
            />
            {t("verifiedLabel")}
          </label>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="flex-1 min-h-10 text-xs font-medium"
            >
              {tCommon("cancel")}
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 min-h-10 text-xs font-semibold"
            >
              {isSubmitting ? t("saving") : t("save")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default function AdminVenuesPage() {
  const locale = useLocale();
  const t = useTranslations("admin.venues");
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState<VerificationFilter>("ALL");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [editingVenue, setEditingVenue] = useState<AdminVenueDto | null>(null);
  const debouncedSearch = useDebounce(search, 300);

  const venuesQuery = useQuery({
    queryKey: [
      "admin",
      "venues",
      { status: statusFilter, search: debouncedSearch, page },
    ],
    queryFn: () =>
      adminService.getVenues({
        ...(statusFilter !== "ALL" ? { isVerified: statusFilter } : {}),
        ...(debouncedSearch.trim() ? { search: debouncedSearch.trim() } : {}),
        page,
        per_page: 20,
      }),
  });

  const updateVenueMutation = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateAdminVenueRequest;
    }) => adminService.updateVenue(id, payload),
    onSuccess: (updated) => {
      toast.success(t("toasts.updated", { name: updated.name }));
      void queryClient.invalidateQueries({ queryKey: ["admin", "venues"] });
    },
    onError: (err) => {
      toast.error(
        err instanceof Error ? err.message : t("toasts.updateError"),
      );
    },
  });

  const deleteVenueMutation = useMutation({
    mutationFn: (id: string) => adminService.deleteVenue(id),
    onSuccess: () => {
      toast.success(t("toasts.deleted"));
      void queryClient.invalidateQueries({ queryKey: ["admin", "venues"] });
      void queryClient.invalidateQueries({ queryKey: ["admin", "spaces"] });
    },
    onError: (err) => {
      toast.error(
        err instanceof Error ? err.message : t("toasts.deleteError"),
      );
    },
  });

  const venues = venuesQuery.data?.items ?? [];
  const pagination = venuesQuery.data?.pagination;

  return (
    <main className="max-w-7xl mx-auto px-6 py-8 space-y-6">
      <div className="pb-6 border-b border-(--border-subtle)">
        <h1 className="text-2xl font-bold tracking-[-0.02em] text-(--text-primary)">
          {t("title")}
        </h1>
        <p className="text-[13px] text-(--text-muted) mt-1">{t("subtitle")}</p>
      </div>

      <Card className="p-4 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search
            className="size-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-(--text-muted)"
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
            className="pl-8 text-xs"
          />
        </div>

        <Select
          aria-label={t("filterAria")}
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value as VerificationFilter);
            setPage(1);
          }}
          className="w-full sm:w-52 text-xs"
        >
          <option value="ALL">{t("filterAll")}</option>
          <option value="false">{t("filterPending")}</option>
          <option value="true">{t("filterVerified")}</option>
        </Select>
      </Card>

      <DataState
        isLoading={venuesQuery.isLoading}
        isError={venuesQuery.isError}
        error={venuesQuery.error}
        data={venues}
        isEmpty={(items) => items.length === 0}
        onRetry={() => void venuesQuery.refetch()}
        loadingFallback={
          <div className="space-y-2">
            <Skeleton className="h-14 rounded-lg" />
            <Skeleton className="h-14 rounded-lg" />
            <Skeleton className="h-14 rounded-lg" />
          </div>
        }
        emptyFallback={
          <EmptyState title={t("emptyTitle")} description={t("emptyDesc")} />
        }
      >
        {(items) => (
          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t("table.venue")}</TableHead>
                    <TableHead>{t("table.owner")}</TableHead>
                    <TableHead>{t("table.spaces")}</TableHead>
                    <TableHead>{t("table.status")}</TableHead>
                    <TableHead>{t("table.registered")}</TableHead>
                    <TableHead className="text-right">
                      {t("table.actions")}
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {items.map((venue) => (
                    <TableRow key={venue.id}>
                      <TableCell>
                        <div className="font-semibold text-xs text-(--text-primary)">
                          {venue.name}
                        </div>
                        <div className="text-[11px] text-(--text-muted)">
                          {venue.city} • {venue.address}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="text-xs font-medium text-(--text-primary)">
                          {venue.vendorName}
                        </div>
                        <div className="text-[11px] text-(--text-muted)">
                          {venue.vendorEmail}
                        </div>
                      </TableCell>
                      <TableCell className="font-mono-tabular text-xs">
                        {t("unitsCount", { count: venue.spacesCount })}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={venue.isVerified ? "success" : "warning"}
                        >
                          {venue.isVerified
                            ? t("filterVerified")
                            : t("filterPending")}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-xs text-(--text-muted)">
                        {formatLocalizedDate(venue.createdAt, locale)}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          {!venue.isVerified ? (
                            <Button
                              type="button"
                              size="sm"
                              disabled={updateVenueMutation.isPending}
                              onClick={() =>
                                updateVenueMutation.mutate({
                                  id: venue.id,
                                  payload: { isVerified: true },
                                })
                              }
                              className="text-xs h-8 px-2.5"
                            >
                              <Check className="size-3.5" aria-hidden="true" />
                              {t("approve")}
                            </Button>
                          ) : (
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              disabled={updateVenueMutation.isPending}
                              onClick={() =>
                                updateVenueMutation.mutate({
                                  id: venue.id,
                                  payload: { isVerified: false },
                                })
                              }
                              className="text-xs h-8 px-2.5"
                            >
                              <ShieldOff
                                className="size-3.5"
                                aria-hidden="true"
                              />
                              {t("revokeVerification")}
                            </Button>
                          )}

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
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>
        )}
      </DataState>

      {pagination && pagination.total_pages > 1 && (
        <PaginationControls
          page={pagination.current_page}
          totalPages={pagination.total_pages}
          totalItems={pagination.total}
          limit={pagination.per_page}
          onPageChange={setPage}
        />
      )}

      <EditVenueDialog
        venue={editingVenue}
        onOpenChange={(open) => {
          if (!open) setEditingVenue(null);
        }}
        onSave={async (id, payload) => {
          await updateVenueMutation.mutateAsync({ id, payload });
        }}
      />
    </main>
  );
}
