'use client';

import { Suspense, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { signOut, useSession } from '@/lib/auth-client';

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

function DefaultAvatar() {
  return (
    <svg
      viewBox="0 0 100 100"
      className="size-full"
      aria-hidden="true"
    >
      <circle cx="50" cy="50" r="50" fill="#D4D4D8" />
      <circle cx="50" cy="37" r="18" fill="#FFFFFF" />
      <path
        d="M17 84 C20 65, 33 58, 50 58 C67 58, 80 65, 83 84 A46 46 0 0 1 17 84 Z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

function UserMenu() {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [menuOpen, setMenuOpen] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [failedImageUrl, setFailedImageUrl] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;

    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen]);

  async function handleLogout() {
    setIsSigningOut(true);
    try {
      await signOut();
      setMenuOpen(false);
      router.refresh();
    } finally {
      setIsSigningOut(false);
    }
  }

  if (isPending) {
    return (
      <div
        className="size-9 rounded-full bg-muted animate-pulse"
        aria-label="Memuat status akun"
      />
    );
  }

  if (!session?.user) {
    return (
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
    );
  }

  const user = session.user;
  const showPhoto = Boolean(user.image) && failedImageUrl !== user.image;

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        onClick={() => setMenuOpen((prev) => !prev)}
        aria-haspopup="menu"
        aria-expanded={menuOpen}
        aria-label="Menu profil pengguna"
        className="flex size-9 items-center justify-center overflow-hidden rounded-full border border-(--border-subtle) bg-(--bg-subtle) transition hover:ring-2 hover:ring-ring/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {showPhoto && user.image ? (
          <Image
            src={user.image}
            alt={user.name || 'Foto profil'}
            width={36}
            height={36}
            referrerPolicy="no-referrer"
            onError={() => setFailedImageUrl(user.image ?? null)}
            className="size-full object-cover"
          />
        ) : (
          <DefaultAvatar />
        )}
      </button>

      {menuOpen ? (
        <div
          role="menu"
          className="absolute right-0 mt-2 w-56 rounded-xl border border-(--border-subtle) bg-(--bg-surface) p-1.5 shadow-md"
        >
          <div className="border-b border-(--border-subtle) px-3 py-2">
            <p className="truncate text-sm font-semibold text-(--text-primary)">
              {user.name}
            </p>
            <p className="truncate text-xs text-(--text-muted)">
              {user.email}
            </p>
          </div>
          <button
            type="button"
            role="menuitem"
            disabled={isSigningOut}
            onClick={handleLogout}
            className="mt-1 flex w-full items-center rounded-lg px-3 py-2 text-left text-sm font-medium text-destructive transition hover:bg-destructive/10 disabled:opacity-50"
          >
            {isSigningOut ? 'Keluar...' : 'Log Out'}
          </button>
        </div>
      ) : null}
    </div>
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

        <UserMenu />
      </div>
    </header>
  );
}
