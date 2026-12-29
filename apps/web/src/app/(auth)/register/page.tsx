"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { EmailVerificationForm } from "@/components/auth/EmailVerificationForm";
import { RegisterForm } from "@/components/auth/RegisterForm";
import { LanguageSwitcher } from "@/components/layout/LanguageSwitcher";
import { useAuth } from "@/hooks/useAuth";
import { authClient, signIn, signUp } from "@/lib/auth-client";
import { getDashboardPath } from "@/lib/auth-redirect";

export default function RegisterPage() {
  const tRegister = useTranslations("auth.register");
  const tVerify = useTranslations("auth.verifyEmail");
  const router = useRouter();
  const { user, isLoading, isAuthenticated } = useAuth();

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      router.replace(getDashboardPath(user?.role));
    }
  }, [isLoading, isAuthenticated, user?.role, router]);

  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [pendingEmail, setPendingEmail] = useState<string | null>(null);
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
      setErrorMessage(error.message || tRegister("registerError"));
      return;
    }

    setPendingEmail(values.email);
    setInfoMessage(tRegister("otpSentInfo"));
  }

  async function handleVerifyOtp(otp: string) {
    if (!pendingEmail) return;

    setErrorMessage(null);
    setInfoMessage(null);
    const { error } = await authClient.emailOtp.verifyEmail({
      email: pendingEmail,
      otp,
    });

    if (error) {
      setErrorMessage(error.message || tVerify("invalidOtp"));
      return;
    }

    router.push("/login?verified=1");
  }

  async function handleResendOtp() {
    if (!pendingEmail) return;

    setErrorMessage(null);
    setInfoMessage(null);
    const { error } = await authClient.emailOtp.sendVerificationOtp({
      email: pendingEmail,
      type: "email-verification",
    });

    if (error) {
      setErrorMessage(error.message || tVerify("resendError"));
      return;
    }

    setInfoMessage(tVerify("resendSuccess"));
  }

  async function handleGoogleRegister() {
    setErrorMessage(null);
    const { error } = await signIn.social({
      provider: "google",
      callbackURL: `${window.location.origin}/auth/callback`,
    });

    if (error) {
      setErrorMessage(error.message || tRegister("googleError"));
    }
  }

  if (isLoading || isAuthenticated) {
    return <div className="min-h-screen bg-[#d5dcdc]" />;
  }

  return (
    <div className="relative min-h-screen bg-[#d5dcdc]">
      <div className="fixed top-4 right-4 z-50">
        <LanguageSwitcher size="sm" />
      </div>
      {pendingEmail ? (
        <EmailVerificationForm
          email={pendingEmail}
          onVerify={handleVerifyOtp}
          onResend={handleResendOtp}
          onChangeEmail={() => {
            setPendingEmail(null);
            setErrorMessage(null);
            setInfoMessage(null);
          }}
          errorMessage={errorMessage}
          infoMessage={infoMessage}
        />
      ) : (
        <RegisterForm
          onSubmit={handleRegister}
          onGoogleRegister={handleGoogleRegister}
          errorMessage={errorMessage}
          loginHref="/login"
          termsHref="#"
          privacyHref="#"
        />
      )}
    </div>
  );
}
