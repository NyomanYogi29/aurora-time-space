"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { LoginForm } from "@/components/auth/LoginForm";
import { LanguageSwitcher } from "@/components/layout/LanguageSwitcher";
import { useAuth } from "@/hooks/useAuth";
import { signIn } from "@/lib/auth-client";
import { getDashboardPath, getSafeRedirectPath } from "@/lib/auth-redirect";
import type { DemoAccount } from "@/lib/demo-accounts";

function LoginContent() {
  const t = useTranslations("auth.login");
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, isLoading, isAuthenticated, refreshSession } = useAuth();
  const isVerified = searchParams.get("verified") === "1";
  const safeRedirect = getSafeRedirectPath(searchParams.get("redirect"));

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      router.replace(safeRedirect ?? getDashboardPath(user?.role));
    }
  }, [isLoading, isAuthenticated, user?.role, safeRedirect, router]);

  const [prevVerified, setPrevVerified] = useState(isVerified);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [warningMessage, setWarningMessage] = useState<string | null>(null);
  const [showVerifiedBanner, setShowVerifiedBanner] = useState(isVerified);

  if (isVerified !== prevVerified) {
    setPrevVerified(isVerified);
    setErrorMessage(null);
    setWarningMessage(null);
    setShowVerifiedBanner(isVerified);
  }

  function applyRateLimitFeedback(
    status: number | undefined,
    headers: Headers | null,
  ): boolean {
    if (status === 429) {
      const retryAfterRaw = headers?.get("Retry-After");
      const retryAfter = retryAfterRaw
        ? Number.parseInt(retryAfterRaw, 10)
        : NaN;
      const waitSeconds =
        Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter : 60;
      setWarningMessage(null);
      setErrorMessage(t("rateLimitError", { seconds: waitSeconds }));
      return true;
    }

    const remainingRaw = headers?.get("X-RateLimit-Remaining");
    const remaining =
      remainingRaw !== null && remainingRaw !== undefined
        ? Number.parseInt(remainingRaw, 10)
        : NaN;

    if (Number.isFinite(remaining) && remaining <= 3) {
      if (remaining > 0) {
        setWarningMessage(t("rateLimitWarningRemaining", { remaining }));
      } else {
        setWarningMessage(t("rateLimitWarningExhausted"));
      }
    } else {
      setWarningMessage(null);
    }

    return false;
  }

  async function handleLogin(values: { email: string; password: string }) {
    setErrorMessage(null);
    setShowVerifiedBanner(false);
    let responseHeaders: Headers | null = null;
    const { data, error } = await signIn.email(
      {
        email: values.email,
        password: values.password,
      },
      {
        onResponse(ctx) {
          responseHeaders = ctx.response.headers;
        },
      },
    );

    if (error) {
      if (applyRateLimitFeedback(error.status, responseHeaders)) {
        return;
      }
      if (error.code === "EMAIL_NOT_VERIFIED") {
        setErrorMessage(t("emailNotVerified"));
        return;
      }
      setErrorMessage(error.message || t("invalidCredentials"));
      return;
    }

    setWarningMessage(null);
    const userRole = (data?.user as { role?: string | null } | undefined)?.role;
    await refreshSession();
    router.replace(safeRedirect ?? getDashboardPath(userRole));
    router.refresh();
  }

  async function handleDemoLogin(account: DemoAccount) {
    setErrorMessage(null);
    setShowVerifiedBanner(false);
    let responseHeaders: Headers | null = null;
    const { error } = await signIn.email(
      {
        email: account.email,
        password: account.password,
      },
      {
        onResponse(ctx) {
          responseHeaders = ctx.response.headers;
        },
      },
    );

    if (error) {
      if (applyRateLimitFeedback(error.status, responseHeaders)) {
        return;
      }
      setErrorMessage(
        error.message || t("demoError", { label: account.label }),
      );
      return;
    }

    setWarningMessage(null);
    await refreshSession();
    router.replace(safeRedirect ?? account.defaultRedirect);
    router.refresh();
  }

  async function handleGoogleLogin() {
    setErrorMessage(null);
    setShowVerifiedBanner(false);
    const callbackPath = safeRedirect
      ? `/auth/callback?redirect=${encodeURIComponent(safeRedirect)}`
      : "/auth/callback";
    const { error } = await signIn.social({
      provider: "google",
      callbackURL: `${window.location.origin}${callbackPath}`,
    });

    if (error) {
      setErrorMessage(error.message || t("googleError"));
    }
  }

  if (isLoading || isAuthenticated) {
    return null;
  }

  return (
    <LoginForm
      onSubmit={handleLogin}
      onDemoLogin={handleDemoLogin}
      onGoogleLogin={handleGoogleLogin}
      onClearFeedback={() => setErrorMessage(null)}
      errorMessage={errorMessage}
      warningMessage={warningMessage}
      successMessage={
        showVerifiedBanner && !errorMessage ? t("verifiedBanner") : null
      }
      forgotPasswordHref="#"
      registerHref="/register"
    />
  );
}

export default function LoginPage() {
  return (
    <div className="relative min-h-screen bg-[#d5dcdc]">
      <div className="fixed top-4 right-4 z-50">
        <LanguageSwitcher size="sm" />
      </div>
      <Suspense fallback={null}>
        <LoginContent />
      </Suspense>
    </div>
  );
}
