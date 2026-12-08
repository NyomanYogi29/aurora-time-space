"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@aurora/ui/components/ui/button";
import { RegisterForm } from "@/components/auth/RegisterForm";
import { authClient, signIn, signUp } from "@/lib/auth-client";

export default function RegisterPage() {
  const router = useRouter();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [pendingEmail, setPendingEmail] = useState<string | null>(null);
  const [otp, setOtp] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);

  async function handleRegister(values: {
    name: string;
    email: string;
    password: string;
  }) {
    setErrorMessage(null);
    const { error } = await signUp.email({
      name: values.name,
      email: values.email,
      password: values.password,
    });

    if (error) {
      setErrorMessage(error.message || "Pendaftaran gagal. Silakan coba lagi.");
      return;
    }

    setPendingEmail(values.email);
    setInfoMessage(
      "Kode verifikasi 6 digit telah dikirim. Cek console backend (mode development).",
    );
  }

  async function handleVerifyOtp(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!pendingEmail) return;

    setErrorMessage(null);
    setInfoMessage(null);
    setIsVerifying(true);
    try {
      const { error } = await authClient.emailOtp.verifyEmail({
        email: pendingEmail,
        otp: otp.trim(),
      });

      if (error) {
        setErrorMessage(error.message || "Kode verifikasi tidak valid.");
        return;
      }

      router.push("/login?verified=1");
    } finally {
      setIsVerifying(false);
    }
  }

  async function handleResendOtp() {
    if (!pendingEmail) return;

    setErrorMessage(null);
    setInfoMessage(null);
    setIsResending(true);
    try {
      const { error } = await authClient.emailOtp.sendVerificationOtp({
        email: pendingEmail,
        type: "email-verification",
      });

      if (error) {
        setErrorMessage(error.message || "Gagal mengirim ulang kode.");
        return;
      }

      setInfoMessage("Kode verifikasi baru telah dikirim.");
    } finally {
      setIsResending(false);
    }
  }

  async function handleGoogleRegister() {
    setErrorMessage(null);
    const { error } = await signIn.social({
      provider: "google",
      callbackURL: `${window.location.origin}/`,
    });

    if (error) {
      setErrorMessage(error.message || "Gagal daftar menggunakan Google.");
    }
  }

  if (pendingEmail) {
    return (
      <div className="flex min-h-[calc(100vh-4rem)] w-full items-center justify-center bg-background px-4 py-8">
        <div className="w-full max-w-[400px] rounded-2xl border border-border bg-card p-6 shadow-xs sm:p-8">
          <div className="mb-6 space-y-1.5 text-center">
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              Verifikasi Email
            </h1>
            <p className="text-sm text-muted-foreground">
              Masukkan kode verifikasi yang dikirim ke{" "}
              <span className="font-medium text-foreground">{pendingEmail}</span>
            </p>
          </div>

          <form onSubmit={handleVerifyOtp} className="space-y-4">
            {infoMessage ? (
              <div
                role="status"
                className="rounded-xl border border-emerald-500/30 bg-status-success-bg px-3.5 py-2.5 text-xs font-medium text-status-success-text"
              >
                {infoMessage}
              </div>
            ) : null}

            {errorMessage ? (
              <div
                role="alert"
                className="rounded-xl border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-xs font-medium text-destructive"
              >
                {errorMessage}
              </div>
            ) : null}

            <div className="space-y-1.5">
              <label
                htmlFor="otp-code"
                className="block text-sm font-medium text-foreground"
              >
                Kode Verifikasi (OTP)
              </label>
              <input
                id="otp-code"
                name="otp"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                required
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                placeholder="123456"
                className="h-10 w-full rounded-full border border-transparent bg-muted px-4 text-center font-mono text-base tracking-[0.35em] text-foreground placeholder:text-muted-foreground transition-colors outline-none focus:border-ring focus:bg-card focus:ring-3 focus:ring-ring/20"
              />
            </div>

            <Button
              type="submit"
              disabled={isVerifying}
              className="mt-2 h-10 w-full rounded-full bg-primary text-sm font-medium text-primary-foreground hover:bg-accent-hover"
            >
              {isVerifying ? "Memverifikasi..." : "Verifikasi"}
            </Button>
          </form>

          <div className="mt-5 flex items-center justify-between text-xs text-muted-foreground">
            <button
              type="button"
              disabled={isResending}
              onClick={handleResendOtp}
              className="font-medium text-foreground underline underline-offset-4 hover:text-primary disabled:opacity-50"
            >
              {isResending ? "Mengirim..." : "Kirim ulang kode"}
            </button>
            <button
              type="button"
              onClick={() => {
                setPendingEmail(null);
                setOtp("");
                setErrorMessage(null);
              }}
              className="hover:text-foreground"
            >
              Ganti email
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <RegisterForm
      onSubmit={handleRegister}
      onGoogleRegister={handleGoogleRegister}
      errorMessage={errorMessage}
      loginHref="/login"
      termsHref="#"
      privacyHref="#"
    />
  );
}
