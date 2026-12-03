import type { Metadata } from "next";
import { LoginForm } from "@/components/auth/LoginForm";

export const metadata: Metadata = {
  title: "Masuk | Aurora",
  description: "Masuk ke akun Aurora anda untuk melanjutkan.",
};

export default function LoginPage() {
  return (
    <LoginForm
      forgotPasswordHref="#"
      registerHref="/register"
    />
  );
}
