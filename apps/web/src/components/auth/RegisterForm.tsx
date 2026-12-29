"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Button } from "@aurora/ui/components/ui/button";
import { cn } from "@aurora/ui/lib/utils";
import { GoogleIcon } from "./google-icon";
import { PasswordInput } from "./password-input";

export interface RegisterFormProps {
  onSubmit?: (values: {
    name: string;
    email: string;
    password: string;
  }) => void | Promise<void>;
  onGoogleRegister?: () => void;
  errorMessage?: string | null;
  loginHref?: string;
  termsHref?: string;
  privacyHref?: string;
  className?: string;
}

export function RegisterForm({
  onSubmit,
  onGoogleRegister,
  errorMessage,
  loginHref = "/login",
  termsHref = "/terms",
  privacyHref = "/privacy",
  className,
}: RegisterFormProps) {
  const t = useTranslations("auth.register");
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

  return (
    <div className="flex min-h-screen w-full items-center justify-center px-4 py-8">
      <div
        className={cn(
          "w-full max-w-[400px] rounded-2xl border border-border bg-card p-6 shadow-xs sm:p-8",
          className,
        )}
      >
        <div className="mb-6 space-y-1.5 text-center">
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            {t("title")}
          </h1>
          <p className="text-sm text-muted-foreground">
            {t("subtitle")}
          </p>
        </div>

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
              {t("nameLabel")}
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
              {t("emailLabel")}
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
              {t("passwordLabel")}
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
            {isSubmitting ? t("submitting") : t("submit")}
          </Button>
        </form>

        <div className="my-5 flex items-center gap-3">
          <div className="h-px flex-1 bg-border" />
          <span className="text-xs text-muted-foreground">
            {t("divider")}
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
          {t("google")}
        </Button>

        <p className="mt-6 text-center text-sm text-muted-foreground">
          {t("hasAccount")}{" "}
          <Link
            href={loginHref}
            className="font-medium text-foreground underline underline-offset-4 hover:text-primary"
          >
            {t("signIn")}
          </Link>
        </p>

        <p className="mt-4 text-center text-xs leading-relaxed text-muted-foreground/80">
          {t("termsPrefix")}{" "}
          <Link
            href={termsHref}
            className="underline underline-offset-4 hover:text-foreground"
          >
            {t("termsLink")}
          </Link>{" "}
          {t("termsAnd")}{" "}
          <Link
            href={privacyHref}
            className="underline underline-offset-4 hover:text-foreground"
          >
            {t("privacyLink")}
          </Link>
        </p>
      </div>
    </div>
  );
}
