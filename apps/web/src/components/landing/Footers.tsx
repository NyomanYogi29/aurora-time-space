import Link from "next/link";

export function Footers() {
  return (
    <footer className="border-t border-(--border-subtle) bg-(--bg-surface) py-8 px-6 text-xs text-(--text-muted)">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
        <span>
          © 2026 Aurora Time Space. Marketplace Sewa Ruang &amp; Studio Per Jam.
        </span>
        <div className="flex items-center gap-5">
          <Link href="/spaces" className="hover:text-(--text-primary)">
            Katalog Ruang
          </Link>
          <Link href="/login" className="hover:text-(--text-primary)">
            Masuk
          </Link>
          <Link href="/register" className="hover:text-(--text-primary)">
            Daftar Akun
          </Link>
        </div>
      </div>
    </footer>
  );
}
