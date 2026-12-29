import type { ReactNode } from "react";
import type { Metadata } from "next";
import { RoleGuard } from "@/components/auth/RoleGuard";
import { AdminDashboardShell } from "@/components/layout/AdminDashboardShell";

export const instant = false;

export const metadata: Metadata = {
  title: "Admin Panel",
  robots: { index: false, follow: false },
};

export default function AdminPortalLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <RoleGuard allowedRoles={["ADMIN"]}>
      <AdminDashboardShell>{children}</AdminDashboardShell>
    </RoleGuard>
  );
}
