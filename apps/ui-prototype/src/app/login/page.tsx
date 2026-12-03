"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    router.push("/dashboard");
  };

  return (
    <div className="max-w-md mx-auto px-6 py-14">
      <div className="p-6 md:p-8 rounded-lg border border-(--border-subtle) bg-(--bg-surface) space-y-6">
        <div>
          <h1 className="text-xl font-bold tracking-[-0.02em] text-(--text-primary)">
            Masuk ke Akun
          </h1>
          <p className="text-[13px] text-(--text-muted) mt-1">
            Gunakan akun terdaftar atau pilih pintasan peran untuk simulasi
            RBAC.
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-(--text-primary)">
              Alamat Email
            </label>
            <input
              type="email"
              required
              defaultValue="made@customer.id"
              className="px-3 py-2 text-[13px] rounded-lg border border-(--border-subtle) bg-(--bg-canvas) focus:outline-none focus:border-(--text-primary)"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-(--text-primary)">
              Kata Sandi
            </label>
            <input
              type="password"
              required
              defaultValue="password123"
              className="px-3 py-2 text-[13px] rounded-lg border border-(--border-subtle) bg-(--bg-canvas) focus:outline-none focus:border-(--text-primary)"
            />
          </div>

          <button
            type="submit"
            className="w-full py-2.5 rounded-md bg-(--accent-primary) hover:bg-(--accent-hover) text-(--accent-contrast) text-sm font-semibold transition cursor-pointer"
          >
            Masuk Sekarang
          </button>
        </form>

        {/* Pintasan Simulasi RBAC tanpa Nested Card */}
        <div className="pt-5 border-t border-(--border-subtle) space-y-2">
          <div className="text-xs font-medium text-(--text-muted)">
            Simulasi Login Cepat (Multi-Role RBAC):
          </div>
          <div className="grid grid-cols-3 gap-2 text-xs font-medium text-center">
            <Link
              href="/dashboard"
              className="py-2 px-2.5 rounded-md bg-(--bg-subtle) hover:bg-zinc-200 text-(--text-primary) transition"
            >
              Customer
            </Link>
            <Link
              href="/partner"
              className="py-2 px-2.5 rounded-md bg-(--bg-subtle) hover:bg-zinc-200 text-(--text-primary) transition"
            >
              Partner
            </Link>
            <Link
              href="/admin"
              className="py-2 px-2.5 rounded-md bg-(--bg-subtle) hover:bg-zinc-200 text-(--text-primary) transition"
            >
              Admin
            </Link>
          </div>
        </div>

        <p className="text-xs text-(--text-muted) text-center">
          Belum punya akun?{" "}
          <Link
            href="/register"
            className="font-semibold text-(--accent-primary) hover:underline"
          >
            Daftar Akun Baru
          </Link>
        </p>
      </div>
    </div>
  );
}
