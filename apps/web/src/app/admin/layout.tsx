import type { ReactNode } from "react";
import { AdminSubNavbar } from "@/components/admin/AdminSubNavbar";
import { RoleGuard } from "@/components/auth/RoleGuard";

export const instant = false;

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
