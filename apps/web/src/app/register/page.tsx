"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { clientEnv } from "@aurora/env/client";
import type {
  LinkWhatsAppAccountResponse,
  WhatsAppTokenInfoDto,
} from "@aurora/types";
import { EmailVerificationForm } from "@/components/auth/EmailVerificationForm";
import {
  RegisterForm,
  type LinkedWhatsAppState,
  type WhatsAppTokenBannerState,
} from "@/components/auth/RegisterForm";
import { authClient, signIn, signUp, useSession } from "@/lib/auth-client";
import { api } from "@/lib/axios";
import { ApiClientError } from "@/lib/errors";

function RegisterContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const waToken = searchParams.get("wa_token")?.trim() || null;

  const { data: session } = useSession();

  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [pendingEmail, setPendingEmail] = useState<string | null>(null);
  const [pendingPassword, setPendingPassword] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);
  const [whatsappTokenState, setWhatsappTokenState] =
    useState<WhatsAppTokenBannerState | null>(() =>
      waToken ? { status: "loading" } : null,
    );
  const [linkedWhatsApp, setLinkedWhatsApp] =
    useState<LinkedWhatsAppState | null>(null);
  const [isLinkingWhatsApp, setIsLinkingWhatsApp] = useState(false);
  const autoLinkedRef = useRef(false);

  // Validate wa_token on mount / token change
  useEffect(() => {
    if (!waToken) {
      return;
    }

    let cancelled = false;
    api
      .get<WhatsAppTokenInfoDto>(
        `/api/whatsapp/token/${encodeURIComponent(waToken)}`,
      )
      .then((res) => {
        if (cancelled) return;
        setWhatsappTokenState({
          status: "valid",
          maskedPhoneNumber: res.data.maskedPhoneNumber,
        });
      })
      .catch((err) => {
        if (cancelled) return;
        const message =
          err instanceof ApiClientError
            ? err.message
            : "Tautan WhatsApp tidak valid atau sudah kedaluwarsa.";
        setWhatsappTokenState({
          status: "invalid",
          errorMessage: message,
        });
      });

    return () => {
      cancelled = true;
    };
  }, [waToken]);

  // If user is already authenticated (e.g., returned from /login?wa_token=... or Google OAuth), link automatically
  useEffect(() => {
    if (
      !waToken ||
      !session?.user ||
      whatsappTokenState?.status !== "valid" ||
      linkedWhatsApp ||
      autoLinkedRef.current
    ) {
      return;
    }

    autoLinkedRef.current = true;
    let cancelled = false;

    Promise.resolve()
      .then(() => {
        if (!cancelled) setIsLinkingWhatsApp(true);
        return api.post<LinkWhatsAppAccountResponse>(
          "/api/whatsapp/link-account",
          { token: waToken },
        );
      })
      .then((res) => {
        if (cancelled) return;
        setLinkedWhatsApp({
          phoneNumber: res.data.phoneNumber,
          botNumber: clientEnv.NEXT_PUBLIC_WHATSAPP_BOT_NUMBER,
        });
      })
      .catch((err) => {
        if (cancelled) return;
        const message =
          err instanceof ApiClientError
            ? err.message
            : "Gagal menghubungkan akun WhatsApp.";
        setErrorMessage(message);
      })
      .finally(() => {
        if (!cancelled) setIsLinkingWhatsApp(false);
      });

    return () => {
      cancelled = true;
    };
  }, [waToken, session?.user, whatsappTokenState?.status, linkedWhatsApp]);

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
    setPendingPassword(values.password);
    setInfoMessage(
      "Kode verifikasi 6 digit telah dikirim. Cek console backend (mode development).",
    );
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
      setErrorMessage(error.message || "Kode verifikasi tidak valid.");
      return;
    }

    if (waToken && whatsappTokenState?.status === "valid" && pendingPassword) {
      const signInRes = await signIn.email({
        email: pendingEmail,
        password: pendingPassword,
      });

      if (signInRes.error) {
        router.push(
          `/login?verified=1&wa_token=${encodeURIComponent(waToken)}`,
        );
        return;
      }

      try {
        const linkRes = await api.post<LinkWhatsAppAccountResponse>(
          "/api/whatsapp/link-account",
          { token: waToken },
        );
        setPendingEmail(null);
        setPendingPassword(null);
        setLinkedWhatsApp({
          phoneNumber: linkRes.data.phoneNumber,
          botNumber: clientEnv.NEXT_PUBLIC_WHATSAPP_BOT_NUMBER,
        });
        return;
      } catch (err) {
        const message =
          err instanceof ApiClientError
            ? err.message
            : "Email terverifikasi, namun gagal menghubungkan WhatsApp.";
        setPendingEmail(null);
        setPendingPassword(null);
        setErrorMessage(message);
        return;
      }
    }

    router.push(
      waToken
        ? `/login?verified=1&wa_token=${encodeURIComponent(waToken)}`
        : "/login?verified=1",
    );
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
      setErrorMessage(error.message || "Gagal mengirim ulang kode.");
      return;
    }

    setInfoMessage("Kode verifikasi baru telah dikirim.");
  }

  async function handleGoogleRegister() {
    setErrorMessage(null);
    const callbackURL = waToken
      ? `${window.location.origin}/register?wa_token=${encodeURIComponent(waToken)}`
      : `${window.location.origin}/`;

    const { error } = await signIn.social({
      provider: "google",
      callbackURL,
    });

    if (error) {
      setErrorMessage(error.message || "Gagal daftar menggunakan Google.");
    }
  }

  if (pendingEmail) {
    return (
      <EmailVerificationForm
        email={pendingEmail}
        onVerify={handleVerifyOtp}
        onResend={handleResendOtp}
        onChangeEmail={() => {
          setPendingEmail(null);
          setPendingPassword(null);
          setErrorMessage(null);
          setInfoMessage(null);
        }}
        errorMessage={errorMessage}
        infoMessage={infoMessage}
      />
    );
  }

  return (
    <RegisterForm
      onSubmit={handleRegister}
      onGoogleRegister={handleGoogleRegister}
      errorMessage={errorMessage}
      whatsappTokenState={waToken ? whatsappTokenState : null}
      linkedWhatsApp={linkedWhatsApp}
      isLinkingWhatsApp={isLinkingWhatsApp}
      loginHref={
        waToken ? `/login?wa_token=${encodeURIComponent(waToken)}` : "/login"
      }
      termsHref="#"
      privacyHref="#"
    />
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={null}>
      <RegisterContent />
    </Suspense>
  );
}
