'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  BadgeCheck,
  Bot,
  Building2,
  LayoutDashboard,
  ReceiptText,
  Store,
  Users,
} from "lucide-react";

const ADMIN_NAV_ITEMS = [
  { href: "/admin", label: "Ringkasan & Moderasi", icon: LayoutDashboard },
  { href: "/admin/vendor-applications", label: "Pengajuan Vendor", icon: Store },
  { href: "/admin/venues", label: "Verifikasi Mitra", icon: BadgeCheck },
  { href: "/admin/spaces", label: "Audit Katalog Ruang", icon: Building2 },
  { href: "/admin/transactions", label: "Transaksi Midtrans", icon: ReceiptText },
  { href: "/admin/users", label: "Mitra & Pengguna", icon: Users },
  { href: "/admin/ai", label: "Aura AI & Guardrail", icon: Bot },
];

export function AdminSubNavbar() {
  const pathname = usePathname();

  return (
    <div className="border-b border-(--border-subtle) bg-(--bg-surface)">
      <div className="max-w-7xl mx-auto px-6 flex items-center justify-between gap-4 overflow-x-auto">
        <nav className="flex items-center gap-1 py-2.5" aria-label="Navigasi Portal Admin">
          {ADMIN_NAV_ITEMS.map((item) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition ${
                  isActive
                    ? 'bg-(--text-primary) text-(--bg-surface) font-semibold'
                    : 'text-(--text-secondary) hover:text-(--text-primary) hover:bg-(--bg-subtle)'
                }`}
              >
                <Icon className="size-3.5 shrink-0" aria-hidden="true" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <span className="hidden md:inline-block text-[11px] font-medium text-(--text-muted) shrink-0">
          Mode Akses: <strong className="text-(--text-primary)">Platform Administrator</strong>
        </span>
      </div>
    </div>
  );
}
