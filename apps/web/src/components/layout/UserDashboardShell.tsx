"use client";

import type { ReactNode } from "react";
import {
  Compass,
  LayoutDashboard,
  ShieldCheck,
  Store,
  User,
} from "lucide-react";
import {
  DashboardShell,
  type DashboardHeaderAction,
  type DashboardNavItem,
} from "@/components/layout/DashboardShell";
import { useAuth } from "@/hooks/useAuth";

const USER_NAV_ITEMS: DashboardNavItem[] = [
  {
    label: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
    isActive: (pathname) => pathname === "/dashboard",
  },
  {
    label: "Eksplorasi Ruang",
    href: "/spaces",
    icon: Compass,
    isActive: (pathname) => pathname.startsWith("/spaces"),
  },
  {
    label: "Profile",
    href: "/profile",
    icon: User,
    isActive: (pathname) => pathname.startsWith("/profile"),
  },
];

export function UserDashboardShell({ children }: { children: ReactNode }) {
  const { isAuthenticated, isVendor, isAdmin } = useAuth();
  const canAccessVendor = isAuthenticated && (isVendor || isAdmin);
  const canAccessAdmin = isAuthenticated && isAdmin;

  const headerActions: DashboardHeaderAction[] = [];

  if (canAccessAdmin) {
    headerActions.push({
      href: "/admin",
      icon: ShieldCheck,
      tooltip: "Dashboard Admin",
      className: "text-primary hover:bg-primary/10",
    });
  }

  headerActions.push({
    href: canAccessVendor ? "/vendor" : "/become-vendor",
    icon: Store,
    tooltip: canAccessVendor
      ? "Portal Vendor"
      : "Promosikan tempatmu! Jadilah salah satu vendor kami!",
    className: canAccessVendor
      ? "text-primary hover:bg-primary/10"
      : "text-muted-foreground hover:bg-muted hover:text-foreground",
  });

  return (
    <DashboardShell
      title="Dashboard Pengguna"
      navAriaLabel="Navigasi dashboard pengguna"
      navItems={USER_NAV_ITEMS}
      headerActions={headerActions}
    >
      {children}
    </DashboardShell>
  );
}
