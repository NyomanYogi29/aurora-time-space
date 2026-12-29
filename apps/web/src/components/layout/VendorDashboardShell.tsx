"use client";

import type { ReactNode } from "react";
import { useTranslations } from "next-intl";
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

export function VendorDashboardShell({ children }: { children: ReactNode }) {
  const t = useTranslations("dashboardNav.vendor");
  const { isAuthenticated, isAdmin } = useAuth();
  const canAccessAdmin = isAuthenticated && isAdmin;

  const navItems: DashboardNavItem[] = [
    {
      label: t("overview"),
      href: "/vendor",
      icon: ClipboardCheck,
      isActive: (pathname) => pathname === "/vendor",
    },
    {
      label: t("venues"),
      href: "/vendor/venues",
      icon: Building2,
      isActive: (pathname) => pathname.startsWith("/vendor/venues"),
    },
    {
      label: t("spaces"),
      href: "/vendor/spaces",
      icon: DoorOpen,
      isActive: (pathname) => pathname.startsWith("/vendor/spaces"),
    },
    {
      label: t("schedule"),
      href: "/vendor/schedule",
      icon: CalendarClock,
      isActive: (pathname) => pathname.startsWith("/vendor/schedule"),
    },
    {
      label: t("bookings"),
      href: "/vendor/bookings",
      icon: Wallet,
      isActive: (pathname) => pathname.startsWith("/vendor/bookings"),
    },
    {
      label: t("profile"),
      href: "/vendor/profile",
      icon: User,
      isActive: (pathname) => pathname.startsWith("/vendor/profile"),
    },
  ];

  const headerActions: DashboardHeaderAction[] = [
    {
      href: "/dashboard",
      icon: User,
      tooltip: t("backToUserTooltip"),
      className:
        "text-muted-foreground hover:bg-muted hover:text-foreground",
    },
  ];

  if (canAccessAdmin) {
    headerActions.push({
      href: "/admin",
      icon: ShieldCheck,
      tooltip: t("adminTooltip"),
      className: "text-primary hover:bg-primary/10",
    });
  }

  return (
    <DashboardShell
      title={t("title")}
      navAriaLabel={t("ariaLabel")}
      navItems={navItems}
      profileHref="/vendor/profile"
      headerActions={headerActions}
    >
      {children}
    </DashboardShell>
  );
}
