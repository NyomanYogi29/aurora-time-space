"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { Button } from "@aurora/ui/components/ui/button";
import { cn } from "@aurora/ui/lib/utils";
import { GoogleIcon } from "./google-icon";
import { PasswordInput } from "./password-input";

export interface WhatsAppTokenBannerState {
  status: "loading" | "valid" | "invalid";
  maskedPhoneNumber?: string;
  errorMessage?: string;
}

export interface LinkedWhatsAppState {
  phoneNumber: string;
  botNumber: string;
}

export interface RegisterFormProps {
  onSubmit?: (values: {
    name: string;
    email: string;
    password: string;
  }) => void | Promise<void>;
  onGoogleRegister?: () => void;
  errorMessage?: string | null;
  whatsappTokenState?: WhatsAppTokenBannerState | null;
  linkedWhatsApp?: LinkedWhatsAppState | null;
  isLinkingWhatsApp?: boolean;
  loginHref?: string;
  termsHref?: string;
  privacyHref?: string;
  className?: string;
}

export function RegisterForm({
  onSubmit,
  onGoogleRegister,
  errorMessage,
  whatsappTokenState,
  linkedWhatsApp,
  isLinkingWhatsApp = false,
  loginHref = "/login",
  termsHref = "/terms",
  privacyHref = "/privacy",
  className,
}: RegisterFormProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!onSubmit) return;

    setIsSubmitting(true);
    try {
      await onSubmit({ name, email, password });
    } finally {
      setIsSubmitting(false);
    }
  }

  if (linkedWhatsApp) {
    const cleanBotNumber = linkedWhatsApp.botNumber.replace(/\D/g, "");
    const whatsappReturnUrl = cleanBotNumber
      ? `https://wa.me/${cleanBotNumber}`
      : "https://wa.me/";

    return (
      <div className="flex min-h-[calc(100vh-4rem)] w-full items-center justify-center bg-background px-4 py-8">
        <div
          className={cn(
            "w-full max-w-[420px] rounded-2xl border border-border bg-card p-6 text-center shadow-xs sm:p-8",
            className,
          )}
        >
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-status-success-bg text-status-success-text">
            <span className="text-xl font-bold">✓</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            WhatsApp Terhubung!
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Akun Aurora Time Space Anda berhasil terhubung dengan nomor
            WhatsApp{" "}
            <span className="font-medium text-foreground">
              {linkedWhatsApp.phoneNumber}
            </span>
            . Anda sekarang dapat langsung mencari ruangan dan melakukan booking
            bersama Aura AI di WhatsApp.
          </p>

          <div className="mt-6 space-y-3">
            <a
              href={whatsappReturnUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 w-full items-center justify-center rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground transition-colors hover:bg-accent-hover"
            >
              Kembali ke WhatsApp
            </a>
            <Link
              href="/dashboard"
              className="inline-flex h-10 w-full items-center justify-center rounded-full border border-border bg-card px-5 text-sm font-medium text-foreground transition-colors hover:bg-muted"
            >
              Buka Dashboard Aurora
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-[calc(100vh-4rem)] w-full items-center justify-center bg-background px-4 py-8">
      <div
        className={cn(
          "w-full max-w-[400px] rounded-2xl border border-border bg-card p-6 shadow-xs sm:p-8",
          className,
        )}
      >
        <div className="mb-6 space-y-1.5 text-center">
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Buat Akun
          </h1>
          <p className="text-sm text-muted-foreground">
            Daftar untuk mulai mengeksplorasi fitur lebih lanjut
          </p>
        </div>

        {whatsappTokenState ? (
          <div
            role="status"
            className={cn(
              "mb-4 rounded-xl border px-3.5 py-2.5 text-xs leading-relaxed",
              whatsappTokenState.status === "invalid"
                ? "border-destructive/30 bg-destructive/10 text-destructive"
                : "border-emerald-500/30 bg-status-success-bg text-status-success-text",
            )}
          >
            {whatsappTokenState.status === "loading" ? (
              <p className="font-medium">
                Memvalidasi tautan WhatsApp Anda...
              </p>
            ) : whatsappTokenState.status === "valid" ? (
              <>
                <p className="font-semibold">
                  Menghubungkan akun dengan WhatsApp Anda
                </p>
                {whatsappTokenState.maskedPhoneNumber ? (
                  <p className="mt-0.5 opacity-90">
                    Nomor terdeteksi: {whatsappTokenState.maskedPhoneNumber}
                  </p>
                ) : null}
              </>
            ) : (
              <p className="font-medium">
                {whatsappTokenState.errorMessage ||
                  "Tautan WhatsApp tidak valid atau sudah kedaluwarsa."}
              </p>
            )}
          </div>
        ) : null}

        {isLinkingWhatsApp ? (
          <div
            role="status"
            className="mb-4 rounded-xl border border-border bg-muted px-3.5 py-2.5 text-center text-xs font-medium text-foreground"
          >
            Sedang menghubungkan akun Anda dengan WhatsApp...
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="space-y-4">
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
              htmlFor="register-name"
              className="block text-sm font-medium text-foreground"
            >
              Nama
            </label>
            <input
              id="register-name"
              name="name"
              type="text"
              autoComplete="name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="John Doe"
              className="h-10 w-full rounded-full border border-transparent bg-muted px-4 text-sm text-foreground placeholder:text-muted-foreground transition-colors outline-none focus:border-ring focus:bg-card focus:ring-3 focus:ring-ring/20"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="register-email"
              className="block text-sm font-medium text-foreground"
            >
              Email
            </label>
            <input
              id="register-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="m@example.com"
              className="h-10 w-full rounded-full border border-transparent bg-muted px-4 text-sm text-foreground placeholder:text-muted-foreground transition-colors outline-none focus:border-ring focus:bg-card focus:ring-3 focus:ring-ring/20"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="register-password"
              className="block text-sm font-medium text-foreground"
            >
              Password
            </label>
            <PasswordInput
              id="register-password"
              name="password"
              autoComplete="new-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <Button
            type="submit"
            disabled={isSubmitting}
            className="mt-2 h-10 w-full rounded-full bg-primary text-sm font-medium text-primary-foreground hover:bg-accent-hover"
          >
            {isSubmitting ? "Memproses..." : "Daftar"}
          </Button>
        </form>

        <div className="my-5 flex items-center gap-3">
          <div className="h-px flex-1 bg-border" />
          <span className="text-xs text-muted-foreground">
            Atau lanjutkan dengan
          </span>
          <div className="h-px flex-1 bg-border" />
        </div>

        <Button
          type="button"
          variant="outline"
          onClick={onGoogleRegister}
          className="h-10 w-full rounded-full border-border bg-card text-sm font-medium text-foreground hover:bg-muted"
        >
          <GoogleIcon />
          Daftar dengan Google
        </Button>

        <p className="mt-6 text-center text-sm text-muted-foreground">
          Sudah punya akun?{" "}
          <Link
            href={loginHref}
            className="font-medium text-foreground underline underline-offset-4 hover:text-primary"
          >
            Masuk
          </Link>
        </p>

        <p className="mt-4 text-center text-xs leading-relaxed text-muted-foreground/80">
          Dengan mendaftar, anda menyetujui{" "}
          <Link
            href={termsHref}
            className="underline underline-offset-4 hover:text-foreground"
          >
            Syarat Layanan
          </Link>{" "}
          dan{" "}
          <Link
            href={privacyHref}
            className="underline underline-offset-4 hover:text-foreground"
          >
            Kebijakan Layanan
          </Link>
        </p>
      </div>
    </div>
  );
}
