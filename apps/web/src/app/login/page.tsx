"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { LoginForm } from "@/components/auth/LoginForm";
import { signIn } from "@/lib/auth-client";

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isVerified = searchParams.get("verified") === "1";

  const [prevVerified, setPrevVerified] = useState(isVerified);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showVerifiedBanner, setShowVerifiedBanner] = useState(isVerified);

  if (isVerified !== prevVerified) {
    setPrevVerified(isVerified);
    setErrorMessage(null);
    setShowVerifiedBanner(isVerified);
  }

  async function handleLogin(values: { email: string; password: string }) {
    setErrorMessage(null);
    setShowVerifiedBanner(false);
    const { error } = await signIn.email({
      email: values.email,
      password: values.password,
    });

    if (error) {
      if (error.code === "EMAIL_NOT_VERIFIED") {
        setErrorMessage(
          "Email Anda belum diverifikasi. Silakan verifikasi kode OTP terlebih dahulu.",
        );
        return;
      }
      setErrorMessage(error.message || "Email atau password salah.");
      return;
    }

    router.push("/");
    router.refresh();
  }

  async function handleGoogleLogin() {
    setErrorMessage(null);
    setShowVerifiedBanner(false);
    const { error } = await signIn.social({
      provider: "google",
      callbackURL: `${window.location.origin}/`,
    });

    if (error) {
      setErrorMessage(error.message || "Gagal masuk menggunakan Google.");
    }
  }

  return (
    <LoginForm
      onSubmit={handleLogin}
      onGoogleLogin={handleGoogleLogin}
      onClearFeedback={() => setErrorMessage(null)}
      errorMessage={errorMessage}
      successMessage={
        showVerifiedBanner && !errorMessage
          ? "Email berhasil diverifikasi. Silakan masuk dengan akun Anda."
          : null
      }
      forgotPasswordHref="#"
      registerHref="/register"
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
