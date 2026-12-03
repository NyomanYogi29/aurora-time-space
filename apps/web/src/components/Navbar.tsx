'use client';

import { Suspense } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

function NavLinks() {
  const pathname = usePathname();
  const isSpacesActive = pathname.startsWith('/spaces');
  const isDashboardActive = pathname.startsWith('/dashboard');

  return (
    <>
      <Link
        href="/spaces"
        className={`text-[13px] transition ${
          isSpacesActive
            ? 'text-(--text-primary) font-semibold'
            : 'text-(--text-muted) hover:text-(--text-primary) font-medium'
        }`}
      >
        Eksplorasi Ruang
      </Link>
      <Link
        href="/dashboard"
        className={`text-[13px] transition ${
          isDashboardActive
            ? 'text-(--text-primary) font-semibold'
            : 'text-(--text-muted) hover:text-(--text-primary) font-medium'
        }`}
      >
        Dashboard
      </Link>
    </>
  );
}

export default function Navbar() {
  return (
    <header className="sticky top-0 z-40 bg-(--bg-surface) border-b border-(--border-subtle)">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-6">
        <div className="flex items-center gap-8">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-(--accent-primary)" />
            <span className="text-sm font-bold tracking-tight text-(--text-primary)">
              AURORA TIME SPACE
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-6">
            <Suspense
              fallback={
                <>
                  <Link
                    href="/spaces"
                    className="text-[13px] font-medium text-(--text-muted) hover:text-(--text-primary)"
                  >
                    Eksplorasi Ruang
                  </Link>
                  <Link
                    href="/dashboard"
                    className="text-[13px] font-medium text-(--text-muted) hover:text-(--text-primary)"
                  >
                    Dashboard
                  </Link>
                </>
              }
            >
              <NavLinks />
            </Suspense>
          </nav>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            href="/login"
            className="px-3.5 py-2 rounded-md border border-(--border-subtle) bg-(--bg-surface) hover:bg-(--bg-subtle) text-[13px] font-medium text-(--text-primary) transition"
          >
            Masuk
          </Link>
          <Link
            href="/register"
            className="px-4 py-2 rounded-md bg-(--accent-primary) hover:bg-(--accent-hover) text-(--accent-contrast) text-[13px] font-semibold transition"
          >
            Daftar Akun
          </Link>
        </div>
      </div>
    </header>
  );
}