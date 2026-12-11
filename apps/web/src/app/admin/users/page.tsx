'use client';

import { useState } from 'react';
import {
  INITIAL_PLATFORM_USERS,
  type AccountStatus,
  type PlatformUserItem,
  type PlatformUserRole,
} from '@/data/mockOperations';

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
      <div className="pb-6 border-b border-(--border-subtle)">
        <h1 className="text-2xl font-bold tracking-[-0.02em] text-(--text-primary)">
          Manajemen Mitra Vendor &amp; Pengguna
        </h1>
        <p className="text-[13px] text-(--text-muted) mt-0.5">
          Verifikasi pendaftaran mitra penyedia ruangan baru serta kelola status aktif akun pengguna.
        </p>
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
              <button
                key={tab.id}
                type="button"
                onClick={() => setRoleFilter(tab.id)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer ${
                  roleFilter === tab.id
                    ? 'bg-(--text-primary) text-(--bg-surface)'
                    : 'bg-(--bg-subtle) text-(--text-secondary)'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari nama, email, atau nama venue..."
            className="w-full md:w-72 px-3.5 py-2 rounded-md border border-(--border-subtle) bg-(--bg-surface) text-xs text-(--text-primary)"
          />
        </div>

        {/* Tabel Pengguna */}
        <div className="rounded-lg border border-(--border-subtle) bg-(--bg-surface) overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-(--border-subtle) bg-(--bg-subtle) text-(--text-muted)">
                <th className="py-3 px-4 font-semibold">Nama &amp; Email</th>
                <th className="py-3 px-4 font-semibold">Peran (Role)</th>
                <th className="py-3 px-4 font-semibold">Venue / Lokasi</th>
                <th className="py-3 px-4 font-semibold">Bergabung</th>
                <th className="py-3 px-4 font-semibold">Status Akun</th>
                <th className="py-3 px-4 font-semibold text-right">Tindakan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-(--border-subtle)">
              {filteredUsers.map((user) => (
                <tr key={user.id} className="hover:bg-(--bg-subtle)/50">
                  <td className="py-3.5 px-4">
                    <div className="font-semibold text-(--text-primary)">{user.name}</div>
                    <div className="text-(--text-muted)">{user.email}</div>
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="px-2 py-0.5 rounded bg-(--bg-subtle) font-mono-tabular text-[11px] font-semibold text-(--text-primary)">
                      {user.role}
                    </span>
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="text-(--text-primary)">{user.venueOrCompany ?? '—'}</div>
                    <div className="text-(--text-muted)">{user.city}</div>
                  </td>
                  <td className="py-3.5 px-4 text-(--text-secondary)">{user.joinedAt}</td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`px-2 py-0.5 rounded font-semibold ${
                        user.status === 'ACTIVE'
                          ? 'bg-(--status-success-bg) text-(--status-success-text)'
                          : user.status === 'PENDING_VERIFICATION'
                            ? 'bg-amber-500/15 text-amber-800'
                            : 'bg-(--status-danger-bg) text-(--status-danger-text)'
                      }`}
                    >
                      {user.status === 'ACTIVE'
                        ? 'Aktif'
                        : user.status === 'PENDING_VERIFICATION'
                          ? 'Perlu Verifikasi'
                          : 'Ditangguhkan'}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    {user.role === 'ADMIN' ? (
                      <span className="text-[11px] text-(--text-muted)">Akses Sistem</span>
                    ) : (
                      <div className="inline-flex items-center gap-2">
                        {user.status === 'PENDING_VERIFICATION' && (
                          <button
                            type="button"
                            onClick={() => handleStatusChange(user.id, 'ACTIVE')}
                            className="px-3 py-1.5 rounded bg-(--status-success-bg) text-(--status-success-text) font-semibold cursor-pointer"
                          >
                            Verifikasi Mitra
                          </button>
                        )}
                        {user.status === 'ACTIVE' && (
                          <button
                            type="button"
                            onClick={() => handleStatusChange(user.id, 'SUSPENDED')}
                            className="px-3 py-1.5 rounded bg-(--status-danger-bg) text-(--status-danger-text) font-semibold cursor-pointer"
                          >
                            Tangguhkan
                          </button>
                        )}
                        {user.status === 'SUSPENDED' && (
                          <button
                            type="button"
                            onClick={() => handleStatusChange(user.id, 'ACTIVE')}
                            className="px-3 py-1.5 rounded bg-(--bg-subtle) text-(--text-primary) font-semibold cursor-pointer"
                          >
                            Aktifkan Kembali
                          </button>
                        )}
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}