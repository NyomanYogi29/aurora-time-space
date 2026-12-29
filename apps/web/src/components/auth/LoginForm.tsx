"use client";

import { useState, type SubmitEvent } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { clientEnv } from "@aurora/env/client";
import { Button } from "@aurora/ui/components/ui/button";
import { cn } from "@aurora/ui/lib/utils";
import { ShieldCheck, Sparkles, Store, User } from "lucide-react";
import {
  DEMO_ACCOUNTS,
  type DemoAccount,
  type DemoRoleKey,
} from "@/lib/demo-accounts";
import { GoogleIcon } from "./google-icon";
import { PasswordInput } from "./password-input";

const DEMO_ROLE_ICONS: Record<DemoRoleKey, typeof User> = {
  USER: User,
  VENDOR: Store,
  ADMIN: ShieldCheck,
};

export interface LoginFormProps {
  onSubmit?: (values: {
    email: string;
    password: string;
  }) => void | Promise<void>;
  onDemoLogin?: (account: DemoAccount) => void | Promise<void>;
  onGoogleLogin?: () => void;
  onClearFeedback?: () => void;
  errorMessage?: string | null;
  warningMessage?: string | null;
  successMessage?: string | null;
  forgotPasswordHref?: string;
  registerHref?: string;
  className?: string;
}

export function LoginForm({
  onSubmit,
  onDemoLogin,
  onGoogleLogin,
  onClearFeedback,
  errorMessage,
  warningMessage,
  successMessage,
  forgotPasswordHref = "/forgot-password",
  registerHref = "/register",
  className,
}: LoginFormProps) {
  const t = useTranslations("auth.login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [demoLoadingRole, setDemoLoadingRole] = useState<DemoRoleKey | null>(
    null,
  );

  async function handleDemoClick(account: DemoAccount) {
    if (!onDemoLogin || isSubmitting || demoLoadingRole) return;
    setEmail(account.email);
    setPassword(account.password);
    setDemoLoadingRole(account.role);
    try {
      await onDemoLogin(account);
    } finally {
      setDemoLoadingRole(null);
    }
  }

  async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!onSubmit) return;

    setIsSubmitting(true);
    try {
      await onSubmit({ email, password });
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
          {successMessage ? (
            <div
              role="status"
              className="rounded-xl border border-emerald-500/30 bg-status-success-bg px-3.5 py-2.5 text-xs font-medium text-status-success-text"
            >
              {successMessage}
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

          {warningMessage ? (
            <div
              role="status"
              className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-xs font-medium text-amber-800 dark:text-amber-200"
            >
              {warningMessage}
            </div>
          ) : null}

          <div className="space-y-1.5">
            <label
              htmlFor="login-email"
              className="block text-sm font-medium text-foreground"
            >
              {t("emailLabel")}
            </label>
            <input
              id="login-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                onClearFeedback?.();
              }}
              placeholder="m@example.com"
              className="h-10 w-full rounded-full border border-transparent bg-muted px-4 text-sm text-foreground placeholder:text-muted-foreground transition-colors outline-none focus:border-ring focus:bg-card focus:ring-3 focus:ring-ring/20"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="login-password"
                className="text-sm font-medium text-foreground"
              >
                {t("passwordLabel")}
              </label>
              <Link
                href={forgotPasswordHref}
                className="text-xs font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
              >
                {t("forgotPassword")}
              </Link>
            </div>
            <PasswordInput
              id="login-password"
              name="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                onClearFeedback?.();
              }}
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
          onClick={onGoogleLogin}
          disabled={isSubmitting || Boolean(demoLoadingRole)}
          className="h-10 w-full rounded-full border-border bg-card text-sm font-medium text-foreground hover:bg-muted"
        >
          <GoogleIcon />
          {t("google")}
        </Button>

        {clientEnv.NEXT_PUBLIC_DEMO_MODE && onDemoLogin ? (
          <div className="mt-5 rounded-xl border border-border bg-muted/60 p-3.5">
            <div className="mb-2.5 flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-foreground">
                <Sparkles className="size-3.5 text-primary" aria-hidden="true" />
                {t("demoTitle")}
              </span>
              <span className="text-[11px] text-muted-foreground">
                {t("demoBadge")}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {DEMO_ACCOUNTS.map((account) => {
                const Icon = DEMO_ROLE_ICONS[account.role];
                const isLoadingThis = demoLoadingRole === account.role;
                return (
                  <button
                    key={account.role}
                    type="button"
                    onClick={() => handleDemoClick(account)}
                    disabled={isSubmitting || Boolean(demoLoadingRole)}
                    title={`${account.email} — ${account.subtitle}`}
                    className="flex flex-col items-center gap-1 rounded-lg border border-border bg-card px-2 py-2 text-center transition hover:border-primary/50 hover:bg-card/80 disabled:opacity-50 cursor-pointer"
                  >
                    <Icon className="size-4 text-primary" aria-hidden="true" />
                    <span className="text-xs font-semibold text-foreground">
                      {isLoadingThis ? "..." : account.label}
                    </span>
                    <span className="line-clamp-1 text-[10px] text-muted-foreground">
                      {account.subtitle}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}

        <p className="mt-6 text-center text-sm text-muted-foreground">
          {t("noAccount")}{" "}
          <Link
            href={registerHref}
            className="font-medium text-foreground underline underline-offset-4 hover:text-primary"
          >
            {t("createAccount")}
          </Link>
        </p>
      </div>
    </div>
  );
}
