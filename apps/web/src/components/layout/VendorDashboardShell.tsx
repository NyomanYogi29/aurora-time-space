"use client";

import type { ReactNode } from "react";
import {
  Building2,
  CalendarClock,
  ClipboardCheck,
  DoorOpen,
  ShieldCheck,
  User,
  Wallet,
} from "lucide-react";
import {
  DashboardShell,
  type DashboardHeaderAction,
  type DashboardNavItem,
} from "@/components/layout/DashboardShell";
import { useAuth } from "@/hooks/useAuth";

const VENDOR_NAV_ITEMS: DashboardNavItem[] = [
  {
    label: "Overview & Check-In",
    href: "/vendor",
    icon: ClipboardCheck,
    isActive: (pathname) => pathname === "/vendor",
  },
  {
    label: "Venue & Lokasi",
    href: "/vendor/venues",
    icon: Building2,
    isActive: (pathname) => pathname.startsWith("/vendor/venues"),
  },
  {
    label: "Ruangan & Alat Tambahan",
    href: "/vendor/spaces",
    icon: DoorOpen,
    isActive: (pathname) => pathname.startsWith("/vendor/spaces"),
  },
  {
    label: "Maintenance & Kalender",
    href: "/vendor/schedule",
    icon: CalendarClock,
    isActive: (pathname) => pathname.startsWith("/vendor/schedule"),
  },
  {
    label: "Pendapatan & Pesanan",
    href: "/vendor/bookings",
    icon: Wallet,
    isActive: (pathname) => pathname.startsWith("/vendor/bookings"),
  },
  {
    label: "Profile",
    href: "/vendor/profile",
    icon: User,
    isActive: (pathname) => pathname.startsWith("/vendor/profile"),
  },
];

export function VendorDashboardShell({ children }: { children: ReactNode }) {
  const { isAuthenticated, isAdmin } = useAuth();
  const canAccessAdmin = isAuthenticated && isAdmin;

  const headerActions: DashboardHeaderAction[] = [
    {
      href: "/dashboard",
      icon: User,
      tooltip: "Kembali ke Dashboard Pengguna",
      className:
        "text-muted-foreground hover:bg-muted hover:text-foreground",
    },
  ];

  if (canAccessAdmin) {
    headerActions.push({
      href: "/admin",
      icon: ShieldCheck,
      tooltip: "Dashboard Admin",
      className: "text-primary hover:bg-primary/10",
    });
  }

  return (
    <DashboardShell
      title="Dashboard Vendor"
      navAriaLabel="Navigasi dashboard vendor"
      navItems={VENDOR_NAV_ITEMS}
      profileHref="/vendor/profile"
      headerActions={headerActions}
    >
      {children}
    </DashboardShell>
  );
}
