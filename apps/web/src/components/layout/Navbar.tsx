"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { clientEnv } from "@aurora/env/client";
import { Sparkles, Store } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

function NavLinks() {
  const pathname = usePathname();
  const isSpacesActive = pathname.startsWith("/spaces");

  return (
    <Link
      href="/spaces"
      className={`text-[13px] transition ${
        isSpacesActive
          ? "text-(--text-primary) font-semibold"
          : "text-(--text-muted) hover:text-(--text-primary) font-medium"
      }`}
    >
      Eksplorasi Ruang
    </Link>
  );
}

export function VendorNavButton() {
  const pathname = usePathname();
  const { isAuthenticated, isVendor, isAdmin } = useAuth();
  const canAccessVendor = isAuthenticated && (isVendor || isAdmin);
  const isVendorActive = pathname.startsWith("/vendor");

  if (!canAccessVendor) {
    return (
      <Link
        href="/become-vendor"
        title="Jadi Vendor & Buka Venue"
        aria-label="Jadi Vendor & Buka Venue"
        className="group inline-flex items-center gap-1.5 text-[13px] font-medium text-(--text-muted)/70 hover:text-(--accent-primary) transition"
      >
        <Store className="size-4 shrink-0" aria-hidden="true" />
        <span className="group-hover:hidden">Vendor</span>
        <span className="hidden group-hover:inline font-semibold">
          Jadi Vendor &amp; Buka Venue
        </span>
      </Link>
    );
  }

  return (
    <Link
      href="/vendor"
      className={`inline-flex items-center gap-1.5 text-[13px] font-semibold text-(--accent-primary) hover:text-(--accent-hover) active:underline underline-offset-4 transition ${
        isVendorActive ? "underline" : "hover:underline"
      }`}
    >
      <Store className="size-4" aria-hidden="true" />
      <span>Vendor</span>
    </Link>
  );
}

function DefaultAvatar() {
  return (
    <svg viewBox="0 0 100 100" className="size-full" aria-hidden="true">
      <circle cx="50" cy="50" r="50" fill="#D4D4D8" />
      <circle cx="50" cy="37" r="18" fill="#FFFFFF" />
      <path
        d="M17 84 C20 65, 33 58, 50 58 C67 58, 80 65, 83 84 A46 46 0 0 1 17 84 Z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

export function UserMenu() {
  const router = useRouter();
  const { user, isLoading, isAdmin, signOut } = useAuth();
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
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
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

  if (isLoading) {
    return (
      <div
        className="size-9 rounded-full bg-muted animate-pulse"
        aria-label="Memuat status akun"
      />
    );
  }

  if (!user) {
    return (
      <div className="flex items-center gap-2.5">
        {clientEnv.NEXT_PUBLIC_DEMO_MODE ? (
          <Link
            href="/login"
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-md border border-primary/30 bg-primary/10 hover:bg-primary/15 text-[12px] font-semibold text-primary transition"
          >
            <Sparkles className="size-3.5" aria-hidden="true" />
            <span>Demo Login</span>
          </Link>
        ) : null}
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

  const showPhoto = Boolean(user.image) && failedImageUrl !== user.image;
  const rawName = user.name?.trim() || "User";
  const displayName =
    rawName.length > 12 ? `${rawName.slice(0, 12)}...` : rawName;

  return (
    <div
      ref={menuRef}
      className="relative"
      onMouseEnter={() => setMenuOpen(true)}
      onMouseLeave={() => setMenuOpen(false)}
    >
      <button
        type="button"
        onClick={() => setMenuOpen((prev) => !prev)}
        aria-haspopup="menu"
        aria-expanded={menuOpen}
        aria-label="Menu profil pengguna"
        className="flex items-center gap-2.5 rounded-full py-1 pr-1 transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
      >
        <span className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-(--border-subtle) bg-(--bg-subtle)">
          {showPhoto && user.image ? (
            <Image
              src={user.image}
              alt={user.name || "Foto profil"}
              width={36}
              height={36}
              referrerPolicy="no-referrer"
              onError={() => setFailedImageUrl(user.image ?? null)}
              className="size-full object-cover"
            />
          ) : (
            <DefaultAvatar />
          )}
        </span>
        <span
          title={rawName}
          className="hidden sm:inline text-[13px] font-medium text-(--text-primary)"
        >
          {displayName}
        </span>
      </button>

      {menuOpen ? (
        <div className="absolute right-0 top-full pt-1.5">
          <div
            role="menu"
            className="w-56 rounded-xl border border-(--border-subtle) bg-(--bg-surface) p-1.5 shadow-md"
          >
          <div className="border-b border-(--border-subtle) px-3 py-2">
            <p className="truncate text-sm font-semibold text-(--text-primary)">
              {user.name}
            </p>
            <p className="truncate text-xs text-(--text-muted)">{user.email}</p>
          </div>
          <Link
            href="/profile"
            role="menuitem"
            onClick={() => setMenuOpen(false)}
            className="mt-1 flex w-full items-center rounded-lg px-3 py-2 text-left text-sm font-medium text-(--text-primary) transition hover:bg-(--bg-subtle)"
          >
            Profil Saya
          </Link>
          <Link
            href="/dashboard"
            role="menuitem"
            onClick={() => setMenuOpen(false)}
            className="flex w-full items-center rounded-lg px-3 py-2 text-left text-sm font-medium text-(--text-primary) transition hover:bg-(--bg-subtle)"
          >
            Dashboard Saya
          </Link>
          {isAdmin ? (
            <Link
              href="/admin"
              role="menuitem"
              onClick={() => setMenuOpen(false)}
              className="flex w-full items-center rounded-lg px-3 py-2 text-left text-sm font-medium text-(--text-primary) transition hover:bg-(--bg-subtle)"
            >
              Admin Panel
            </Link>
          ) : null}
          <button
            type="button"
            role="menuitem"
            disabled={isSigningOut}
            onClick={handleLogout}
            className="mt-0.5 flex w-full items-center rounded-lg px-3 py-2 text-left text-sm font-medium text-destructive transition hover:bg-destructive/10 disabled:opacity-50 cursor-pointer"
          >
            {isSigningOut ? "Keluar..." : "Log Out"}
          </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

const HIDDEN_NAVBAR_PATHS = new Set([
  "/",
  "/login",
  "/register",
  "/auth/callback",
]);

function NavbarContent() {
  const pathname = usePathname();
  if (HIDDEN_NAVBAR_PATHS.has(pathname)) return null;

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
                <Link
                  href="/spaces"
                  className="text-[13px] font-medium text-(--text-muted) hover:text-(--text-primary)"
                >
                  Eksplorasi Ruang
                </Link>
              }
            >
              <NavLinks />
            </Suspense>
          </nav>
        </div>

        <div className="flex items-center gap-4">
          <Suspense fallback={null}>
            <VendorNavButton />
          </Suspense>
          <div className="h-5 w-px bg-(--border-subtle)" aria-hidden="true" />
          <UserMenu />
        </div>
      </div>
    </header>
  );
}

export default function Navbar() {
  return (
    <Suspense fallback={null}>
      <NavbarContent />
    </Suspense>
  );
}
