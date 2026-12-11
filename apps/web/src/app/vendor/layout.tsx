'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const VENDOR_NAV_ITEMS = [
  { href: '/vendor/dashboard', label: 'Check-in & Ringkasan' },
  { href: '/vendor/spaces', label: 'Unit Ruang & Alat Tambahan' },
  { href: '/vendor/schedule', label: 'Kalender & Maintenance' },
  { href: '/vendor/bookings', label: 'Pesanan & Pendapatan' },
];

export default function VendorPortalLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen">
      {/* Sub-Navbar Khusus Portal Vendor / Staff */}
      <div className="border-b border-(--border-subtle) bg-(--bg-surface)">
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between gap-4 overflow-x-auto">
          <nav className="flex items-center gap-1 py-2.5" aria-label="Navigasi Portal Vendor">
            {VENDOR_NAV_ITEMS.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`px-3.5 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition ${
                    isActive
                      ? 'bg-(--text-primary) text-(--bg-surface) font-semibold'
                      : 'text-(--text-secondary) hover:text-(--text-primary) hover:bg-(--bg-subtle)'
                  }`}
                >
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

      {children}
    </div>
  );
}