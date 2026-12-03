"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function RegisterPage() {
  const router = useRouter();
  const [fromWa, setFromWa] = useState(true);
  const [role, setRole] = useState<"CUSTOMER" | "PARTNER">("CUSTOMER");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [phone, setPhone] = useState("081234567890");

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (phone.trim().length < 10) {
      setErrorMsg("Nomor WhatsApp minimal 10 digit angka.");
      return;
    }
    setErrorMsg(null);
    if (fromWa) {
      alert(
        "Nomor WhatsApp berhasil diverifikasi. Mengalihkan kembali ke chat Rora AI...",
      );
    }
    router.push(role === "PARTNER" ? "/partner" : "/dashboard");
  };

  return (
    <div className="max-w-md mx-auto px-6 py-12">
      <div className="p-6 md:p-8 rounded-lg border border-(--border-subtle) bg-(--bg-surface) space-y-5">
        <div>
          <h1 className="text-xl font-bold tracking-[-0.02em] text-(--text-primary)">
            Daftar Akun Baru
          </h1>
          <p className="text-[13px] text-(--text-muted) mt-1">
            Tautkan nomor WhatsApp untuk mengakses Rora AI dan menerima
            E-Ticket.
          </p>
        </div>

        {/* Toggle Simulasi Token WA */}
        <label className="flex items-center gap-2.5 p-3 rounded-lg bg-(--bg-subtle) text-xs text-(--text-secondary) cursor-pointer">
          <input
            type="checkbox"
            checked={fromWa}
            onChange={(e) => setFromWa(e.target.checked)}
            className="accent-(--accent-primary)"
          />
          <span>
            Simulasi datang dari tautan WhatsApp (
            <code className="font-mono-tabular">?wa_token</code>)
          </span>
        </label>

        {fromWa && (
          <div className="p-3 rounded-lg bg-(--status-success-bg) text-(--status-success-text) text-xs">
            Sesi WhatsApp terdeteksi. Setelah mendaftar, Anda akan diarahkan
            kembali ke percakapan WhatsApp.
          </div>
        )}

        {errorMsg && (
          <div className="p-3 rounded-lg bg-(--status-danger-bg) text-(--status-danger-text) text-xs font-medium">
            {errorMsg}
          </div>
        )}

        {/* Pilihan Role */}
        <div className="grid grid-cols-2 gap-1.5 p-1 rounded-lg bg-(--bg-subtle) text-xs font-medium">
          <button
            type="button"
            onClick={() => setRole("CUSTOMER")}
            className={`py-2 rounded-md transition cursor-pointer ${
              role === "CUSTOMER"
                ? "bg-(--bg-surface) text-(--text-primary) font-semibold shadow-2xs"
                : "text-(--text-muted)"
            }`}
          >
            Penyewa (Customer)
          </button>
          <button
            type="button"
            onClick={() => setRole("PARTNER")}
            className={`py-2 rounded-md transition cursor-pointer ${
              role === "PARTNER"
                ? "bg-(--bg-surface) text-(--text-primary) font-semibold shadow-2xs"
                : "text-(--text-muted)"
            }`}
          >
            Pemilik Venue (Partner)
          </button>
        </div>

        <form onSubmit={handleRegister} className="space-y-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-(--text-primary)">
              Nama Lengkap
            </label>
            <input
              type="text"
              required
              placeholder="Contoh: Made Wijaya"
              className="px-3 py-2 text-[13px] rounded-lg border border-(--border-subtle) bg-(--bg-canvas)"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-(--text-primary)">
              Alamat Email
            </label>
            <input
              type="email"
              required
              placeholder="made@email.com"
              className="px-3 py-2 text-[13px] rounded-lg border border-(--border-subtle) bg-(--bg-canvas)"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-(--text-primary)">
              Nomor WhatsApp
            </label>
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="px-3 py-2 font-mono-tabular text-[13px] rounded-lg border border-(--border-subtle) bg-(--bg-canvas)"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-(--text-primary)">
              Kata Sandi
            </label>
            <input
              type="password"
              required
              placeholder="Minimal 8 karakter"
              className="px-3 py-2 text-[13px] rounded-lg border border-(--border-subtle) bg-(--bg-canvas)"
            />
          </div>

          <button
            type="submit"
            className="w-full py-2.5 rounded-md bg-(--accent-primary) hover:bg-(--accent-hover) text-(--accent-contrast) text-sm font-semibold transition cursor-pointer"
          >
            {fromWa ? "Daftar & Kembali ke WhatsApp" : "Buat Akun"}
          </button>
        </form>

        <p className="text-xs text-(--text-muted) text-center">
          Sudah punya akun?{" "}
          <Link
            href="/login"
            className="font-semibold text-(--accent-primary) hover:underline"
          >
            Masuk di sini
          </Link>
        </p>
      </div>
    </div>
  );
}
