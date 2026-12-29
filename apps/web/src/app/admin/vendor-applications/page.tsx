"use client";

import { useState, type FormEvent } from "react";
import { useLocale, useTranslations } from "next-intl";
import type {
  AdminVendorApplicationDto,
  VendorApplicationStatus,
} from "@aurora/types";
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
import {
  Check,
  ExternalLink,
  FileText,
  MapPin,
  Search,
  ShieldCheck,
  X,
} from "lucide-react";
import { useDebounce } from "@/hooks/useDebounce";
import { formatLocalizedDate } from "@/lib/format";
import { adminService } from "@/service/admin.service";

type StatusFilter = "ALL" | VendorApplicationStatus;

export default function AdminVendorApplicationsPage() {
  const locale = useLocale();
  const t = useTranslations("admin.vendorApps");
  const tCommon = useTranslations("common");
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("PENDING");
  const [searchInput, setSearchInput] = useState("");
  const debouncedSearch = useDebounce(searchInput, 350);
  const [page, setPage] = useState(1);

  const [rejectTarget, setRejectTarget] =
    useState<AdminVendorApplicationDto | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");

  const renderStatusBadge = (status: VendorApplicationStatus) => {
    if (status === "APPROVED") {
      return <Badge variant="success">{t("badgeApproved")}</Badge>;
    }
    if (status === "REJECTED") {
      return <Badge variant="destructive">{t("badgeRejected")}</Badge>;
    }
    return <Badge variant="warning">{t("badgePending")}</Badge>;
  };

  const applicationsQuery = useQuery({
    queryKey: [
      "admin",
      "vendor-applications",
      statusFilter,
      debouncedSearch,
      page,
    ],
    queryFn: () =>
      adminService.getVendorApplications({
        status: statusFilter === "ALL" ? undefined : statusFilter,
        search: debouncedSearch || undefined,
        page,
        per_page: 20,
      }),
  });

  const reviewMutation = useMutation({
    mutationFn: ({
      id,
      status,
      reason,
    }: {
      id: string;
      status: "APPROVED" | "REJECTED";
      reason?: string;
    }) =>
      adminService.reviewVendorApplication(id, {
        status,
        rejectionReason: reason,
      }),
    onSuccess: (updated) => {
      void queryClient.invalidateQueries({
        queryKey: ["admin", "vendor-applications"],
      });
      void queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
      void queryClient.invalidateQueries({ queryKey: ["admin", "venues"] });
      void queryClient.invalidateQueries({ queryKey: ["admin", "dashboard"] });
      if (updated.status === "APPROVED") {
        toast.success(
          t("toasts.approved", {
            name: updated.userName,
            venue: updated.venueName,
          }),
        );
      } else {
        toast.info(t("toasts.rejected", { name: updated.userName }));
      }
      setRejectTarget(null);
      setRejectionReason("");
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : t("toasts.error"));
    },
  });

  const handleRejectSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!rejectTarget || reviewMutation.isPending) return;
    reviewMutation.mutate({
      id: rejectTarget.id,
      status: "REJECTED",
      reason: rejectionReason.trim() || undefined,
    });
  };

  return (
    <main className="max-w-7xl mx-auto px-6 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-(--text-primary)">
            {t("title")}
          </h1>
          <p className="text-sm text-(--text-muted)">{t("subtitle")}</p>
        </div>
      </div>

      <Card className="p-4 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search
            className="size-4 text-(--text-muted) absolute left-3 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <Input
            value={searchInput}
            onChange={(e) => {
              setSearchInput(e.target.value);
              setPage(1);
            }}
            placeholder={t("searchPlaceholder")}
            className="pl-9"
          />
        </div>

        <div className="w-full sm:w-52">
          <Select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as StatusFilter);
              setPage(1);
            }}
          >
            <option value="PENDING">{t("statusPending")}</option>
            <option value="APPROVED">{t("statusApproved")}</option>
            <option value="REJECTED">{t("statusRejected")}</option>
            <option value="ALL">{t("statusAll")}</option>
          </Select>
        </div>
      </Card>

      <DataState
        isLoading={applicationsQuery.isLoading}
        isError={applicationsQuery.isError}
        error={applicationsQuery.error}
        onRetry={() => void applicationsQuery.refetch()}
        data={applicationsQuery.data}
        isEmpty={(d) => d.items.length === 0}
        loadingFallback={
          <Card className="p-6 space-y-3">
            <Skeleton className="h-10 w-full rounded" />
            <Skeleton className="h-10 w-full rounded" />
            <Skeleton className="h-10 w-full rounded" />
          </Card>
        }
        emptyFallback={
          <EmptyState title={t("emptyTitle")} description={t("emptyDesc")} />
        }
      >
        {(data) => (
          <Card className="overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("table.applicant")}</TableHead>
                  <TableHead>{t("table.businessVenue")}</TableHead>
                  <TableHead>{t("table.locationDocs")}</TableHead>
                  <TableHead>{t("table.status")}</TableHead>
                  <TableHead>{t("table.date")}</TableHead>
                  <TableHead className="text-right">
                    {t("table.actions")}
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.items.map((app) => (
                  <TableRow key={app.id}>
                    <TableCell>
                      <div className="font-semibold text-(--text-primary)">
                        {app.userName}
                      </div>
                      <div className="text-xs text-(--text-muted)">
                        {app.userEmail}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="font-semibold text-(--text-primary)">
                        {app.venueName}
                      </div>
                      <div className="text-xs text-(--text-muted)">
                        {app.businessName} ·{" "}
                        <span className="font-medium text-(--text-secondary)">
                          {app.ownershipType === "OWNER"
                            ? t("owner")
                            : t("manager")}
                        </span>
                      </div>
                      {app.description && (
                        <div className="text-xs text-(--text-secondary) mt-1 line-clamp-2 max-w-xs">
                          {app.description}
                        </div>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="text-sm font-medium text-(--text-primary)">
                        {app.city}
                      </div>
                      <div className="text-xs text-(--text-muted) max-w-xs">
                        {app.address}
                      </div>
                      <div className="text-xs text-(--text-secondary) mt-0.5">
                        {app.phoneNumber}
                      </div>
                      <div className="flex flex-wrap gap-2 mt-2">
                        {app.googleMapsUrl && (
                          <a
                            href={app.googleMapsUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded border border-(--border-subtle) px-2 py-0.5 text-[11px] font-medium text-(--text-primary) hover:bg-(--bg-subtle)"
                          >
                            <MapPin className="size-3 text-(--accent-primary)" />
                            <span>{t("maps")}</span>
                            <ExternalLink className="size-2.5 text-(--text-muted)" />
                          </a>
                        )}
                        {app.proposalPdfUrl && (
                          <a
                            href={app.proposalPdfUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded border border-(--border-subtle) px-2 py-0.5 text-[11px] font-medium text-(--text-primary) hover:bg-(--bg-subtle)"
                          >
                            <FileText className="size-3 text-(--accent-primary)" />
                            <span>{t("proposalPdf")}</span>
                            <ExternalLink className="size-2.5 text-(--text-muted)" />
                          </a>
                        )}
                        {app.ownershipProofUrl && (
                          <a
                            href={app.ownershipProofUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded border border-(--border-subtle) px-2 py-0.5 text-[11px] font-medium text-(--text-primary) hover:bg-(--bg-subtle)"
                          >
                            <ShieldCheck className="size-3 text-emerald-600" />
                            <span>{t("proof")}</span>
                            <ExternalLink className="size-2.5 text-(--text-muted)" />
                          </a>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        {renderStatusBadge(app.status)}
                        {app.status === "REJECTED" && app.rejectionReason && (
                          <p className="text-[11px] text-rose-600 max-w-44">
                            {app.rejectionReason}
                          </p>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-xs text-(--text-muted) whitespace-nowrap">
                      {formatLocalizedDate(app.createdAt, locale)}
                    </TableCell>
                    <TableCell className="text-right">
                      {app.status === "PENDING" ? (
                        <div className="inline-flex items-center gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setRejectTarget(app);
                              setRejectionReason("");
                            }}
                            disabled={reviewMutation.isPending}
                          >
                            <X className="size-3.5" aria-hidden="true" />
                            <span>{t("reject")}</span>
                          </Button>
                          <Button
                            size="sm"
                            onClick={() =>
                              reviewMutation.mutate({
                                id: app.id,
                                status: "APPROVED",
                              })
                            }
                            disabled={reviewMutation.isPending}
                          >
                            <Check className="size-3.5" aria-hidden="true" />
                            <span>{t("approve")}</span>
                          </Button>
                        </div>
                      ) : (
                        <span className="text-xs text-(--text-muted)">
                          {t("processed")}
                        </span>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>

            {data.pagination && data.pagination.total_pages > 1 && (
              <div className="p-4 border-t border-(--border-subtle)">
                <PaginationControls
                  page={data.pagination.current_page}
                  totalPages={data.pagination.total_pages}
                  totalItems={data.pagination.total}
                  limit={data.pagination.per_page}
                  onPageChange={setPage}
                />
              </div>
            )}
          </Card>
        )}
      </DataState>

      <Dialog
        open={Boolean(rejectTarget)}
        onOpenChange={(open) => {
          if (!open) {
            setRejectTarget(null);
            setRejectionReason("");
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("rejectDialog.title")}</DialogTitle>
            <DialogDescription>
              {t("rejectDialog.descBefore")}{" "}
              <strong>{rejectTarget?.venueName}</strong>{" "}
              {t("rejectDialog.descBy")}{" "}
              <strong>{rejectTarget?.userName}</strong>.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleRejectSubmit} className="space-y-4">
            <textarea
              rows={3}
              placeholder={t("rejectDialog.placeholder")}
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              className="w-full rounded-md border border-(--border-subtle) bg-(--bg-surface) px-3 py-2 text-sm text-(--text-primary) placeholder:text-(--text-muted) focus:outline-none focus:ring-2 focus:ring-(--accent-primary)/30"
            />
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setRejectTarget(null)}
              >
                {tCommon("cancel")}
              </Button>
              <Button
                type="submit"
                variant="destructive"
                disabled={reviewMutation.isPending}
              >
                {reviewMutation.isPending
                  ? tCommon("processing")
                  : t("rejectDialog.submit")}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </main>
  );
}
