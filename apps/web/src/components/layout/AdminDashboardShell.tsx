"use client";

import type { ReactNode } from "react";
import { useTranslations } from "next-intl";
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

export function AdminDashboardShell({ children }: { children: ReactNode }) {
  const t = useTranslations("dashboardNav.admin");

  const navItems: DashboardNavItem[] = [
    {
      label: t("overview"),
      href: "/admin",
      icon: LayoutDashboard,
      isActive: (pathname) => pathname === "/admin",
    },
    {
      label: t("vendorApplications"),
      href: "/admin/vendor-applications",
      icon: Store,
      isActive: (pathname) => pathname.startsWith("/admin/vendor-applications"),
    },
    {
      label: t("venues"),
      href: "/admin/venues",
      icon: BadgeCheck,
      isActive: (pathname) => pathname.startsWith("/admin/venues"),
    },
    {
      label: t("spaces"),
      href: "/admin/spaces",
      icon: Building2,
      isActive: (pathname) => pathname.startsWith("/admin/spaces"),
    },
    {
      label: t("transactions"),
      href: "/admin/transactions",
      icon: ReceiptText,
      isActive: (pathname) => pathname.startsWith("/admin/transactions"),
    },
    {
      label: t("users"),
      href: "/admin/users",
      icon: Users,
      isActive: (pathname) => pathname.startsWith("/admin/users"),
    },
    {
      label: t("ai"),
      href: "/admin/ai",
      icon: Bot,
      isActive: (pathname) => pathname.startsWith("/admin/ai"),
    },
    {
      label: t("profile"),
      href: "/admin/profile",
      icon: User,
      isActive: (pathname) => pathname.startsWith("/admin/profile"),
    },
  ];

  const headerActions: DashboardHeaderAction[] = [
    {
      href: "/dashboard",
      icon: User,
      tooltip: t("userTooltip"),
      className: "text-muted-foreground hover:bg-muted hover:text-foreground",
    },
    {
      href: "/vendor",
      icon: Store,
      tooltip: t("vendorTooltip"),
      className: "text-primary hover:bg-primary/10",
    },
  ];

  return (
    <DashboardShell
      title={t("title")}
      navAriaLabel={t("ariaLabel")}
      navItems={navItems}
      profileHref="/admin/profile"
      headerActions={headerActions}
    >
      {children}
    </DashboardShell>
  );
}
