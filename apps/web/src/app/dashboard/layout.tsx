import type { ReactNode } from "react";
import type { Metadata } from "next";
import { UserDashboardShell } from "@/components/layout/UserDashboardShell";

export const metadata: Metadata = {
  title: "Dashboard Penyewa",
  robots: { index: false, follow: false },
};

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return <UserDashboardShell>{children}</UserDashboardShell>;
}
