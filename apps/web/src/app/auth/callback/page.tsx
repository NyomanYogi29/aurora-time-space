"use client";

import { Suspense, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { getDashboardPath, getSafeRedirectPath } from "@/lib/auth-redirect";

function AuthCallbackContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, isLoading, isAuthenticated } = useAuth();
  const safeRedirect = getSafeRedirectPath(searchParams.get("redirect"));

  useEffect(() => {
    if (isLoading) return;

    if (!isAuthenticated) {
      router.replace("/login");
      return;
    }

    router.replace(safeRedirect ?? getDashboardPath(user?.role));
  }, [isLoading, isAuthenticated, user?.role, safeRedirect, router]);

  return <div className="min-h-screen bg-[#d5dcdc]" />;
}

export default function AuthCallbackPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#d5dcdc]" />}>
      <AuthCallbackContent />
    </Suspense>
  );
}
