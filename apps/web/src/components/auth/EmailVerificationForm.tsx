"use client";

import { useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@aurora/ui/components/ui/button";

interface EmailVerificationFormProps {
  email: string;
  onVerify: (otp: string) => Promise<void>;
  onResend: () => Promise<void>;
  onChangeEmail: () => void;
  errorMessage?: string | null;
  infoMessage?: string | null;
}

export function EmailVerificationForm({
  email,
  onVerify,
  onResend,
  onChangeEmail,
  errorMessage,
  infoMessage,
}: EmailVerificationFormProps) {
  const t = useTranslations("auth.verifyEmail");
  const [otp, setOtp] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);
  const [isResending, setIsResending] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setIsVerifying(true);
    try {
      await onVerify(otp.trim());
    } finally {
      setIsVerifying(false);
    }
  }

  async function handleResend() {
    setIsResending(true);
    try {
      await onResend();
    } finally {
      setIsResending(false);
    }
  }

  return (
    <div className="flex min-h-screen w-full items-center justify-center px-4 py-8">
      <div className="w-full max-w-[400px] rounded-2xl border border-border bg-card p-6 shadow-xs sm:p-8">
        <div className="mb-6 space-y-1.5 text-center">
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            {t("title")}
          </h1>
          <p className="text-sm text-muted-foreground">
            {t("subtitlePrefix")}{" "}
            <span className="font-medium text-foreground">{email}</span>
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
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
              {t("otpLabel")}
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
            {isVerifying ? t("submitting") : t("submit")}
          </Button>
        </form>

        <div className="mt-5 flex items-center justify-between text-xs text-muted-foreground">
          <button
            type="button"
            disabled={isResending}
            onClick={handleResend}
            className="font-medium text-foreground underline underline-offset-4 hover:text-primary disabled:opacity-50"
          >
            {isResending ? t("resending") : t("resend")}
          </button>
          <button
            type="button"
            onClick={onChangeEmail}
            className="hover:text-foreground"
          >
            {t("changeEmail")}
          </button>
        </div>
      </div>
    </div>
  );
}
