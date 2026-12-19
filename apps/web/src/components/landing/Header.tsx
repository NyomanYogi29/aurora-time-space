"use client";

import { Suspense } from "react";
import Link from "next/link";
import { UserMenu, VendorNavButton } from "@/components/layout/Navbar";

export function Header() {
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
            <Link
              href="/spaces"
              className="text-[13px] font-medium text-(--text-muted) hover:text-(--text-primary) transition"
            >
              Eksplorasi Ruang
            </Link>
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
