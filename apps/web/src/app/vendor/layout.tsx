import type { ReactNode } from "react";
import { RoleGuard } from "@/components/auth/RoleGuard";
import { VendorSubNavbar } from "@/components/vendor/VendorSubNavbar";

export const instant = false;

export default function VendorPortalLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <RoleGuard allowedRoles={["VENDOR", "ADMIN"]}>
      <div className="min-h-screen">
        <VendorSubNavbar />
        {children}
      </div>
    </RoleGuard>
  );
}
