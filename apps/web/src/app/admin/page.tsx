"use client";

import Image from "next/image";
import Link from "next/link";
import type { ModerateSpaceRequest } from "@aurora/types";
import { DataState, EmptyState } from "@aurora/ui/components/data-state";
import { Badge } from "@aurora/ui/components/ui/badge";
import { Button } from "@aurora/ui/components/ui/button";
import { Card } from "@aurora/ui/components/ui/card";
import { Skeleton } from "@aurora/ui/components/ui/skeleton";
import { toast } from "@aurora/ui/components/ui/toast";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, X } from "lucide-react";
import { CATEGORY_LABELS, formatRupiah } from "@/lib/constants";
import { adminService } from "@/service/admin.service";

export default function AdminDashboardPage() {
  const queryClient = useQueryClient();

  const dashboardQuery = useQuery({
    queryKey: ["admin", "dashboard"],
    queryFn: () => adminService.getDashboard(),
  });

  const pendingSpacesQuery = useQuery({
    queryKey: ["admin", "spaces", { status: "PENDING_REVIEW" }],
    queryFn: () =>
      adminService.getSpaces({ status: "PENDING_REVIEW", per_page: 20 }),
  });

  const moderateMutation = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: ModerateSpaceRequest;
    }) => adminService.moderateSpace(id, payload),
    onSuccess: (updated) => {
      toast.success(
        `Ruangan "${updated.name}" diubah menjadi ${updated.status}.`,
      );
      void queryClient.invalidateQueries({ queryKey: ["admin"] });
      void queryClient.invalidateQueries({ queryKey: ["spaces"] });
    },
    onError: (err) => {
      toast.error(
        err instanceof Error ? err.message : "Gagal memoderasi ruangan.",
      );
    },
  });

  const stats = dashboardQuery.data;
  const pendingSpaces = pendingSpacesQuery.data?.items ?? [];

  return (
    <main className="max-w-7xl mx-auto px-6 py-8 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-(--border-subtle)">
        <div>
          <h1 className="text-2xl font-bold tracking-[-0.02em] text-(--text-primary)">
            Ringkasan Platform &amp; Antrean Moderasi
          </h1>
          <p className="text-[13px] text-(--text-muted) mt-1">
            Pantau metrik GMV, pengguna, aktivitas Aura AI, dan verifikasi
            pengajuan ruangan baru.
          </p>
        </div>
        <Link
          href="/admin/ai"
          className="min-h-10 inline-flex items-center px-4 py-2 rounded-md border border-(--border-subtle) bg-(--bg-surface) hover:bg-(--bg-subtle) text-xs font-semibold text-(--text-primary)"
        >
          Kelola Aura AI →
        </Link>
      </div>

      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-5">
          <div className="text-xs text-(--text-muted)">Total GMV Platform</div>
          <div className="text-2xl font-bold font-mono-tabular text-(--text-primary) mt-1">
            {formatRupiah(stats?.gmv ?? 0)}
          </div>
        </Card>

        <Card className="p-5">
          <div className="text-xs text-(--text-muted)">
            Ruangan Menunggu Review
          </div>
          <div className="text-2xl font-bold font-mono-tabular text-(--status-warning-text) mt-1">
            {stats?.pendingSpaces ?? pendingSpaces.length}{" "}
            <span className="text-xs font-normal text-(--text-muted)">
              / {stats?.approvedSpaces ?? 0} tayang
            </span>
          </div>
        </Card>

        <Card className="p-5">
          <div className="text-xs text-(--text-muted)">Pengguna &amp; Mitra</div>
          <div className="text-2xl font-bold font-mono-tabular text-(--text-primary) mt-1">
            {stats?.totalUsers ?? 0}{" "}
            <span className="text-xs font-normal text-(--text-muted)">
              ({stats?.totalVendors ?? 0} vendor)
            </span>
          </div>
        </Card>

        <Card className="p-5">
          <div className="text-xs text-(--text-muted)">
            Percakapan &amp; Guardrail AI
          </div>
          <div className="text-2xl font-bold font-mono-tabular text-(--text-primary) mt-1">
            {stats?.totalAiConversations ?? 0}{" "}
            <span className="text-xs font-normal text-(--text-muted)">
              chat ({stats?.totalGuardrailBlocks ?? 0} blokir)
            </span>
          </div>
        </Card>
      </section>

      <Card className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-(--accent-primary)/30 bg-(--accent-primary)/5">
        <div className="space-y-1">
          <div className="text-xs font-semibold uppercase tracking-wide text-(--accent-primary)">
            Pengajuan Vendor Baru
          </div>
          <p className="text-sm text-(--text-primary) font-medium">
            {stats?.pendingVendorApplications
              ? `Ada ${stats.pendingVendorApplications} pengajuan vendor yang menunggu peninjauan dokumen & persetujuan.`
              : "Tidak ada pengajuan vendor baru yang menunggu persetujuan saat ini."}
          </p>
        </div>
        <Link
          href="/admin/vendor-applications"
          className="min-h-10 shrink-0 inline-flex items-center justify-center px-4 py-2 rounded-md bg-(--accent-primary) hover:bg-(--accent-hover) text-xs font-semibold text-(--accent-contrast) transition"
        >
          Tinjau Pengajuan Vendor →
        </Link>
      </Card>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-(--text-primary)">
            Antrean Moderasi Ruangan ({pendingSpaces.length})
          </h2>
          <Link
            href="/admin/spaces"
            className="text-xs font-semibold text-(--accent-primary) hover:underline"
          >
            Semua Katalog Ruang →
          </Link>
        </div>

        <DataState
          isLoading={pendingSpacesQuery.isLoading}
          isError={pendingSpacesQuery.isError}
          error={pendingSpacesQuery.error}
          data={pendingSpaces}
          isEmpty={(items) => items.length === 0}
          onRetry={() => void pendingSpacesQuery.refetch()}
          loadingFallback={<Skeleton className="h-36 w-full rounded-lg" />}
          emptyFallback={
            <Card className="p-4">
              <EmptyState
                title="Tidak ada antrean moderasi."
                description="Seluruh pengajuan ruangan vendor sudah ditinjau."
              />
            </Card>
          }
        >
          {(items) => (
            <div className="space-y-3">
              {items.map((space) => (
                <Card
                  key={space.id}
                  className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="flex flex-col sm:flex-row gap-4">
                    <div className="w-full sm:w-32 h-22 rounded-md border border-(--border-subtle) overflow-hidden bg-(--bg-subtle) relative shrink-0">
                      <Image
                        src={space.primaryImage}
                        alt={space.name}
                        fill
                        sizes="140px"
                        className="object-cover"
                      />
                    </div>
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant="warning">Pending Review</Badge>
                        <span className="text-xs text-(--text-muted)">
                          {CATEGORY_LABELS[space.category]}
                        </span>
                      </div>
                      <h3 className="text-sm font-semibold text-(--text-primary)">
                        {space.name}
                      </h3>
                      <p className="text-xs text-(--text-muted)">
                        {space.venue.name} • {space.venue.city} •{" "}
                        {formatRupiah(space.pricePerHour)}/jam • Maks.{" "}
                        {space.capacity} org
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <Button
                      type="button"
                      disabled={moderateMutation.isPending}
                      onClick={() =>
                        moderateMutation.mutate({
                          id: space.id,
                          payload: { status: "APPROVED" },
                        })
                      }
                      className="min-h-10 px-3.5 text-xs font-semibold"
                    >
                      <Check className="size-3.5" aria-hidden="true" />
                      Setujui
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      disabled={moderateMutation.isPending}
                      onClick={() =>
                        moderateMutation.mutate({
                          id: space.id,
                          payload: {
                            status: "REJECTED",
                            reason: "Kelengkapan informasi belum memenuhi standar.",
                          },
                        })
                      }
                      className="min-h-10 px-3.5 text-xs font-semibold text-(--status-danger-text)"
                    >
                      <X className="size-3.5" aria-hidden="true" />
                      Tolak
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </DataState>
      </section>
    </main>
  );
}
