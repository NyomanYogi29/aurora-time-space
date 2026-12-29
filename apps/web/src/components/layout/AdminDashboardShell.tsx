"use client";

import type { ReactNode } from "react";
import {
  BadgeCheck,
  Bot,
  Building2,
  LayoutDashboard,
  ReceiptText,
  Store,
  User,
  Users,
} from "lucide-react";
import {
  DashboardShell,
  type DashboardHeaderAction,
  type DashboardNavItem,
} from "@/components/layout/DashboardShell";

const ADMIN_NAV_ITEMS: DashboardNavItem[] = [
  {
    label: "Overview & Moderasi",
    href: "/admin",
    icon: LayoutDashboard,
    isActive: (pathname) => pathname === "/admin",
  },
  {
    label: "Pengajuan Vendor",
    href: "/admin/vendor-applications",
    icon: Store,
    isActive: (pathname) => pathname.startsWith("/admin/vendor-applications"),
  },
  {
    label: "Verifikasi Mitra",
    href: "/admin/venues",
    icon: BadgeCheck,
    isActive: (pathname) => pathname.startsWith("/admin/venues"),
  },
  {
    label: "Audit Katalog Ruang",
    href: "/admin/spaces",
    icon: Building2,
    isActive: (pathname) => pathname.startsWith("/admin/spaces"),
  },
  {
    label: "Transaksi Mitra",
    href: "/admin/transactions",
    icon: ReceiptText,
    isActive: (pathname) => pathname.startsWith("/admin/transactions"),
  },
  {
    label: "Pengguna & Mitra",
    href: "/admin/users",
    icon: Users,
    isActive: (pathname) => pathname.startsWith("/admin/users"),
  },
  {
    label: "Pengaturan Agen AI",
    href: "/admin/ai",
    icon: Bot,
    isActive: (pathname) => pathname.startsWith("/admin/ai"),
  },
  {
    label: "Profile",
    href: "/admin/profile",
    icon: User,
    isActive: (pathname) => pathname.startsWith("/admin/profile"),
  },
];

const ADMIN_HEADER_ACTIONS: DashboardHeaderAction[] = [
  {
    href: "/dashboard",
    icon: User,
    tooltip: "Dashboard Pengguna",
    className: "text-muted-foreground hover:bg-muted hover:text-foreground",
  },
  {
    href: "/vendor",
    icon: Store,
    tooltip: "Dashboard Vendor",
    className: "text-primary hover:bg-primary/10",
  },
];

export function AdminDashboardShell({ children }: { children: ReactNode }) {
  return (
    <DashboardShell
      title="Dashboard Admin"
      navAriaLabel="Navigasi dashboard admin"
      navItems={ADMIN_NAV_ITEMS}
      profileHref="/admin/profile"
      headerActions={ADMIN_HEADER_ACTIONS}
    >
      {children}
    </DashboardShell>
  );
}
