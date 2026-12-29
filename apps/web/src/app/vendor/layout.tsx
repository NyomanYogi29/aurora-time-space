import type { ReactNode } from "react";
import type { Metadata } from "next";
import { RoleGuard } from "@/components/auth/RoleGuard";
import { VendorDashboardShell } from "@/components/layout/VendorDashboardShell";

export const instant = false;

export const metadata: Metadata = {
  title: "Vendor Portal",
  robots: { index: false, follow: false },
};

export default function VendorPortalLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <RoleGuard allowedRoles={["VENDOR", "ADMIN"]}>
      <VendorDashboardShell>{children}</VendorDashboardShell>
    </RoleGuard>
  );
}
