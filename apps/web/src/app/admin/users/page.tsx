'use client';

import { useState } from 'react';
import { Ban, RotateCcw, Search, UserCheck } from 'lucide-react';
import { EmptyState } from '@aurora/ui/components/data-state';
import { Badge } from '@aurora/ui/components/ui/badge';
import { Button } from '@aurora/ui/components/ui/button';
import { Card } from '@aurora/ui/components/ui/card';
import { Input } from '@aurora/ui/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@aurora/ui/components/ui/table';
import {
  INITIAL_PLATFORM_USERS,
  type AccountStatus,
  type PlatformUserItem,
  type PlatformUserRole,
} from '@/data/mockOperations';

const ACCOUNT_STATUS_LABELS: Record<AccountStatus, string> = {
  ACTIVE: 'Aktif',
  PENDING_VERIFICATION: 'Perlu Verifikasi',
  SUSPENDED: 'Ditangguhkan',
};

const ACCOUNT_STATUS_VARIANT: Record<AccountStatus, 'success' | 'warning' | 'destructive'> = {
  ACTIVE: 'success',
  PENDING_VERIFICATION: 'warning',
  SUSPENDED: 'destructive',
};

export default function AdminUsersManagementPage() {
  const [users, setUsers] = useState<PlatformUserItem[]>(INITIAL_PLATFORM_USERS);
  const [roleFilter, setRoleFilter] = useState<'ALL' | PlatformUserRole>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const handleStatusChange = (userId: string, nextStatus: AccountStatus) => {
    setUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, status: nextStatus } : u))
    );
  };

  const filteredUsers = users.filter((u) => {
    const matchRole = roleFilter === 'ALL' ? true : u.role === roleFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchQuery =
      !q ||
      u.name.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      (u.venueOrCompany ?? '').toLowerCase().includes(q);
    return matchRole && matchQuery;
  });

  return (
    <main className="max-w-7xl mx-auto px-6 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-(--border-subtle)">
        <div>
          <h1 className="text-2xl font-bold tracking-[-0.02em] text-(--text-primary)">
            Manajemen Mitra Vendor &amp; Pengguna
          </h1>
          <p className="text-[13px] text-(--text-muted) mt-0.5">
            Verifikasi pendaftaran mitra penyedia ruangan baru serta kelola status aktif akun pengguna.
          </p>
        </div>
        <Badge variant="outline" className="self-start md:self-auto px-2.5 py-1 font-medium">
          [DATA SIMULASI] Belum terhubung ke API
        </Badge>
      </div>

      {/* Filter Role & Pencarian */}
      <section className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'ALL', label: `Semua (${users.length})` },
                {
                  id: 'VENDOR',
                  label: `Mitra Vendor (${users.filter((u) => u.role === 'VENDOR').length})`,
                },
                {
                  id: 'CUSTOMER',
                  label: `Penyewa (${users.filter((u) => u.role === 'CUSTOMER').length})`,
                },
                {
                  id: 'ADMIN',
                  label: `Admin (${users.filter((u) => u.role === 'ADMIN').length})`,
                },
              ] as const
            ).map((tab) => (
              <Button
                key={tab.id}
                type="button"
                size="sm"
                variant={roleFilter === tab.id ? 'default' : 'secondary'}
                onClick={() => setRoleFilter(tab.id)}
                className={
                  roleFilter === tab.id
                    ? 'bg-(--text-primary) text-(--bg-surface) hover:bg-(--text-primary)/90 min-h-9 text-xs'
                    : 'min-h-9 text-xs'
                }
              >
                {tab.label}
              </Button>
            ))}
          </div>

          <div className="relative w-full md:w-72">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              type="search"
              aria-label="Cari pengguna"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama, email, atau nama venue..."
              className="pl-8"
            />
          </div>
        </div>

        {/* Tabel Pengguna */}
        {filteredUsers.length === 0 ? (
          <Card className="p-4">
            <EmptyState
              title="Tidak ada pengguna yang cocok dengan pencarian atau filter peran."
              description="Reset filter untuk menampilkan seluruh akun terdaftar."
              action={
                <Button
                  type="button"
                  size="sm"
                  onClick={() => {
                    setRoleFilter('ALL');
                    setSearchQuery('');
                  }}
                  className="bg-(--text-primary) text-(--bg-surface) hover:bg-(--text-primary)/90"
                >
                  Reset Filter
                </Button>
              }
            />
          </Card>
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead>Nama &amp; Email</TableHead>
                <TableHead>Peran (Role)</TableHead>
                <TableHead>Venue / Lokasi</TableHead>
                <TableHead>Bergabung</TableHead>
                <TableHead>Status Akun</TableHead>
                <TableHead className="text-right">Tindakan</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredUsers.map((user) => (
                <TableRow key={user.id}>
                  <TableCell>
                    <div className="font-semibold text-(--text-primary)">{user.name}</div>
                    <div className="text-(--text-muted)">{user.email}</div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary" className="font-mono-tabular">
                      {user.role}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="text-(--text-primary)">{user.venueOrCompany ?? '—'}</div>
                    <div className="text-(--text-muted)">{user.city}</div>
                  </TableCell>
                  <TableCell className="text-(--text-secondary)">{user.joinedAt}</TableCell>
                  <TableCell>
                    <Badge variant={ACCOUNT_STATUS_VARIANT[user.status]}>
                      {ACCOUNT_STATUS_LABELS[user.status]}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    {user.role === 'ADMIN' ? (
                      <span className="text-[11px] text-(--text-muted)">Akses Sistem</span>
                    ) : (
                      <div className="inline-flex items-center gap-2">
                        {user.status === 'PENDING_VERIFICATION' && (
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            onClick={() => handleStatusChange(user.id, 'ACTIVE')}
                            className="bg-(--status-success-bg) text-(--status-success-text) hover:bg-(--status-success-bg)/80 hover:text-(--status-success-text) font-semibold text-xs"
                          >
                            <UserCheck className="size-3.5" aria-hidden="true" />
                            Verifikasi Mitra
                          </Button>
                        )}
                        {user.status === 'ACTIVE' && (
                          <Button
                            type="button"
                            size="sm"
                            variant="destructive"
                            onClick={() => handleStatusChange(user.id, 'SUSPENDED')}
                            className="bg-(--status-danger-bg) text-(--status-danger-text) hover:bg-(--status-danger-bg)/80 font-semibold text-xs"
                          >
                            <Ban className="size-3.5" aria-hidden="true" />
                            Tangguhkan
                          </Button>
                        )}
                        {user.status === 'SUSPENDED' && (
                          <Button
                            type="button"
                            size="sm"
                            variant="secondary"
                            onClick={() => handleStatusChange(user.id, 'ACTIVE')}
                            className="font-semibold text-xs"
                          >
                            <RotateCcw className="size-3.5" aria-hidden="true" />
                            Aktifkan Kembali
                          </Button>
                        )}
                      </div>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </section>
    </main>
  );
}
