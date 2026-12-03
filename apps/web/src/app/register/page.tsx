import type { Metadata } from "next";
import { RegisterForm } from "@/components/auth/RegisterForm";

export const metadata: Metadata = {
  title: "Daftar Akun | Aurora",
  description: "Daftar akun Aurora untuk mulai mengeksplorasi fitur lebih lanjut.",
};

export default function RegisterPage() {
  return (
    <RegisterForm
      loginHref="/login"
      termsHref="#"
      privacyHref="#"
    />
  );
}
