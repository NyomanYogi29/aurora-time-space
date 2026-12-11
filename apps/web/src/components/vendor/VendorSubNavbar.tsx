'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { CalendarClock, ClipboardCheck, DoorOpen, Wallet } from 'lucide-react';

const VENDOR_NAV_ITEMS = [
  { href: '/vendor', label: 'Check-in & Ringkasan', icon: ClipboardCheck },
  { href: '/vendor/spaces', label: 'Unit Ruang & Alat Tambahan', icon: DoorOpen },
  { href: '/vendor/schedule', label: 'Kalender & Maintenance', icon: CalendarClock },
  { href: '/vendor/bookings', label: 'Pesanan & Pendapatan', icon: Wallet },
];

export function VendorSubNavbar() {
  const pathname = usePathname();

  return (
    <div className="border-b border-(--border-subtle) bg-(--bg-surface)">
      <div className="max-w-7xl mx-auto px-6 flex items-center justify-between gap-4 overflow-x-auto">
        <nav className="flex items-center gap-1 py-2.5" aria-label="Navigasi Portal Vendor">
          {VENDOR_NAV_ITEMS.map((item) => {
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
          Mitra Venue: <strong className="text-(--text-primary)">Aurora Hub Renon</strong>
        </span>
      </div>
    </div>
  );
}
