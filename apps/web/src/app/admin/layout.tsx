import type { ReactNode } from "react";
import type { Metadata } from "next";
import { AdminSubNavbar } from "@/components/admin/AdminSubNavbar";
import { RoleGuard } from "@/components/auth/RoleGuard";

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
      <div className="min-h-screen">
        <AdminSubNavbar />
        {children}
      </div>
    </RoleGuard>
  );
}
