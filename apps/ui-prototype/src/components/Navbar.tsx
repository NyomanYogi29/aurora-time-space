'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function Navbar() {
  const pathname = usePathname();

  const navLinks = [
    { href: '/', label: 'Beranda' },
    { href: '/spaces', label: 'Eksplorasi Ruang' },
    { href: '/dashboard', label: 'Customer' },
    { href: '/partner', label: 'Partner Venue' },
    { href: '/admin', label: 'Admin & AI' },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full border-2 border-charcoal flex items-center justify-center font-extrabold text-sm tracking-tighter">
            AT
          </div>
          <span className="font-bold text-base tracking-tight uppercase text-charcoal">
            Aurora Time Space
          </span>
        </Link>

        <nav className="hidden lg:flex items-center gap-6 text-xs font-semibold uppercase tracking-wider text-slate-500">
          {navLinks.map((link) => {
            const isActive =
              link.href === '/' ? pathname === '/' : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={
                  isActive
                    ? 'text-charcoal border-b-2 border-terracotta pb-1'
                    : 'hover:text-charcoal transition'
                }
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href="/design-system"
            className="hidden sm:inline-block text-[11px] font-semibold text-slate-500 hover:text-charcoal px-2.5 py-1.5 rounded-full bg-soft-gray"
          >
            UI Kit
          </Link>
          <Link
            href="/login"
            className="text-xs font-semibold text-slate-600 hover:text-charcoal px-2 py-2"
          >
            Masuk
          </Link>
          <Link
            href="/register"
            className="px-5 py-2.5 rounded-full bg-terracotta hover:bg-terracotta-hover text-white text-xs font-bold tracking-wide transition"
          >
            Daftar
          </Link>
        </div>
      </div>
    </header>
  );
}