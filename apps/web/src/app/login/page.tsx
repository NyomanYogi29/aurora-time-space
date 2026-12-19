"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { LoginForm } from "@/components/auth/LoginForm";
import { signIn } from "@/lib/auth-client";
import type { DemoAccount } from "@/lib/demo-accounts";

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isVerified = searchParams.get("verified") === "1";
  const waToken = searchParams.get("wa_token")?.trim() || null;
  const rawRedirect = searchParams.get("redirect")?.trim() || null;
  const safeRedirect =
    rawRedirect && rawRedirect.startsWith("/") && !rawRedirect.startsWith("//")
      ? rawRedirect
      : null;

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
      const retryAfter = retryAfterRaw ? Number.parseInt(retryAfterRaw, 10) : NaN;
      const waitSeconds = Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter : 60;
      setWarningMessage(null);
      setErrorMessage(
        `Terlalu banyak percobaan masuk. Silakan coba lagi dalam ${waitSeconds} detik.`,
      );
      return true;
    }

    const remainingRaw = headers?.get("X-RateLimit-Remaining");
    const remaining = remainingRaw !== null && remainingRaw !== undefined
      ? Number.parseInt(remainingRaw, 10)
      : NaN;

    if (Number.isFinite(remaining) && remaining <= 3) {
      if (remaining > 0) {
        setWarningMessage(
          `Sisa ${remaining} percobaan lagi sebelum akses masuk dijeda sementara.`,
        );
      } else {
        setWarningMessage(
          "Batas percobaan tercapai. Percobaan berikutnya akan dijeda sementara.",
        );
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
    const { error } = await signIn.email(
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
        setErrorMessage(
          "Email Anda belum diverifikasi. Silakan verifikasi kode OTP terlebih dahulu.",
        );
        return;
      }
      setErrorMessage(error.message || "Email atau password salah.");
      return;
    }

    setWarningMessage(null);
    router.push(
      waToken
        ? `/register?wa_token=${encodeURIComponent(waToken)}`
        : (safeRedirect ?? "/"),
    );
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
        error.message ||
          `Gagal masuk sebagai Demo ${account.label}. Pastikan seed database sudah dijalankan.`,
      );
      return;
    }

    setWarningMessage(null);
    router.push(
      waToken
        ? `/register?wa_token=${encodeURIComponent(waToken)}`
        : (safeRedirect ?? account.defaultRedirect),
    );
    router.refresh();
  }

  async function handleGoogleLogin() {
    setErrorMessage(null);
    setShowVerifiedBanner(false);
    const { error } = await signIn.social({
      provider: "google",
      callbackURL: waToken
        ? `${window.location.origin}/register?wa_token=${encodeURIComponent(waToken)}`
        : `${window.location.origin}${safeRedirect ?? "/"}`,
    });

    if (error) {
      setErrorMessage(error.message || "Gagal masuk menggunakan Google.");
    }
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
        showVerifiedBanner && !errorMessage
          ? "Email berhasil diverifikasi. Silakan masuk dengan akun Anda."
          : waToken && !errorMessage
            ? "Masuk untuk menghubungkan akun Anda dengan WhatsApp."
            : null
      }
      forgotPasswordHref="#"
      registerHref={
        waToken
          ? `/register?wa_token=${encodeURIComponent(waToken)}`
          : "/register"
      }
    />
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginContent />
    </Suspense>
  );
}
