"use client";

import type { ReactNode } from "react";
import { useTranslations } from "next-intl";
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

export function UserDashboardShell({ children }: { children: ReactNode }) {
  const t = useTranslations("dashboardNav.user");
  const { isAuthenticated, isVendor, isAdmin } = useAuth();
  const canAccessVendor = isAuthenticated && (isVendor || isAdmin);
  const canAccessAdmin = isAuthenticated && isAdmin;

  const navItems: DashboardNavItem[] = [
    {
      label: t("dashboard"),
      href: "/dashboard",
      icon: LayoutDashboard,
      isActive: (pathname) => pathname === "/dashboard",
    },
    {
      label: t("exploreSpaces"),
      href: "/spaces",
      icon: Compass,
      isActive: (pathname) => pathname.startsWith("/spaces"),
    },
    {
      label: t("profile"),
      href: "/profile",
      icon: User,
      isActive: (pathname) => pathname.startsWith("/profile"),
    },
  ];

  const headerActions: DashboardHeaderAction[] = [];

  if (canAccessAdmin) {
    headerActions.push({
      href: "/admin",
      icon: ShieldCheck,
      tooltip: t("adminTooltip"),
      className: "text-primary hover:bg-primary/10",
    });
  }

  headerActions.push({
    href: canAccessVendor ? "/vendor" : "/become-vendor",
    icon: Store,
    tooltip: canAccessVendor
      ? t("vendorPortalTooltip")
      : t("becomeVendorTooltip"),
    className: canAccessVendor
      ? "text-primary hover:bg-primary/10"
      : "text-muted-foreground hover:bg-muted hover:text-foreground",
  });

  return (
    <DashboardShell
      title={t("title")}
      navAriaLabel={t("ariaLabel")}
      navItems={navItems}
      headerActions={headerActions}
    >
      {children}
    </DashboardShell>
  );
}
