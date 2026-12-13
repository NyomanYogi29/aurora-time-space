"use client";

import { useEffect, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { UserRole } from "@aurora/types";
import { Card } from "@aurora/ui/components/ui/card";
import { Skeleton } from "@aurora/ui/components/ui/skeleton";
import { useAuth } from "@/hooks/useAuth";

interface RoleGuardProps {
  allowedRoles: UserRole[];
  children: ReactNode;
}

export function RoleGuard({ allowedRoles, children }: RoleGuardProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isLoading, isAuthenticated } = useAuth();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace(`/login?redirect=${encodeURIComponent(pathname || "/")}`);
    }
  }, [isLoading, isAuthenticated, pathname, router]);

  if (isLoading || !isAuthenticated) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-8 space-y-6">
        <Skeleton className="h-10 w-64 rounded" />
        <Skeleton className="h-40 w-full rounded-lg" />
      </div>
    );
  }

  const userRole = (user?.role?.toUpperCase() ?? "USER") as UserRole;
  if (!allowedRoles.includes(userRole)) {
    return (
      <div className="max-w-xl mx-auto px-6 py-16">
        <Card className="p-8 text-center space-y-4">
          <h1 className="text-xl font-bold text-(--text-primary)">
            Akses Ditolak
          </h1>
          <p className="text-sm text-(--text-muted)">
            Halaman ini hanya dapat diakses oleh akun dengan role{" "}
            {allowedRoles.join(" / ")}.
          </p>
          <Link
            href="/"
            className="inline-flex min-h-10 items-center justify-center rounded-md bg-(--accent-primary) px-4 py-2 text-xs font-semibold text-(--accent-contrast)"
          >
            Kembali ke Beranda
          </Link>
        </Card>
      </div>
    );
  }

  return <>{children}</>;
}
