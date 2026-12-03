"use client";

import { useState, type SubmitEvent } from "react";
import Link from "next/link";
import { Button } from "@aurora/ui/components/ui/button";
import { cn } from "@aurora/ui/lib/utils";
import { GoogleIcon } from "./google-icon";

export interface LoginFormProps {
  onSubmit?: (values: {
    email: string;
    password: string;
  }) => void | Promise<void>;
  onGoogleLogin?: () => void;
  forgotPasswordHref?: string;
  registerHref?: string;
  className?: string;
}

export function LoginForm({
  onSubmit,
  onGoogleLogin,
  forgotPasswordHref = "/forgot-password",
  registerHref = "/register",
  className,
}: LoginFormProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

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
    <div className="flex min-h-screen w-full items-center justify-center bg-background px-4 py-12">
      <div
        className={cn(
          "w-full max-w-[400px] rounded-2xl border border-border bg-card p-6 shadow-xs sm:p-8",
          className,
        )}
      >
        <div className="mb-6 space-y-1.5 text-center">
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Aurora
          </h1>
          <p className="text-sm text-muted-foreground">
            Masuk ke akun anda untuk melanjutkan.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="login-email"
              className="block text-sm font-medium text-foreground"
            >
              Email
            </label>
            <input
              id="login-email"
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
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="login-password"
                className="text-sm font-medium text-foreground"
              >
                Password
              </label>
              <Link
                href={forgotPasswordHref}
                className="text-xs font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
              >
                Lupa password anda?
              </Link>
            </div>
            <input
              id="login-password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="h-10 w-full rounded-full border border-transparent bg-muted px-4 text-sm text-foreground placeholder:text-muted-foreground transition-colors outline-none focus:border-ring focus:bg-card focus:ring-3 focus:ring-ring/20"
            />
          </div>

          <Button
            type="submit"
            disabled={isSubmitting}
            className="mt-2 h-10 w-full rounded-full bg-primary text-sm font-medium text-primary-foreground hover:bg-accent-hover"
          >
            {isSubmitting ? "Memproses..." : "Masuk"}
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
          onClick={onGoogleLogin}
          className="h-10 w-full rounded-full border-border bg-card text-sm font-medium text-foreground hover:bg-muted"
        >
          <GoogleIcon />
          Google
        </Button>

        <p className="mt-6 text-center text-sm text-muted-foreground">
          Belum punya akun?{" "}
          <Link
            href={registerHref}
            className="font-medium text-foreground underline underline-offset-4 hover:text-primary"
          >
            Buat akun
          </Link>
        </p>
      </div>
    </div>
  );
}
