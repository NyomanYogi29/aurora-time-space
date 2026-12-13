import type { Metadata } from 'next';
import Link from 'next/link';
import { Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google';
import { clientEnv } from '@aurora/env/client';
import { Toaster } from '@aurora/ui/components/ui/toast';
import './globals.css';
import { AIChatDrawer } from '@/components/ai/AIChatDrawer';
import Navbar from '@/components/Navbar';
import { Providers } from '@/components/Providers';

const jakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-sans',
  weight: ['400', '500', '600', '700'],
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  weight: ['500', '600', '700'],
});

const siteTitle =
  'Aurora Time Space — Sewa Meeting Room, Coworking & Studio Musik';
const siteDescription =
  'Bandingkan jadwal real-time, kunci slot 15 menit, dan pesan ruang rapat, coworking space, atau studio musik per jam dengan pembayaran Midtrans & asisten Aura AI.';

export const metadata: Metadata = {
  metadataBase: new URL(clientEnv.NEXT_PUBLIC_SITE_URL),
  title: {
    default: siteTitle,
    template: '%s | Aurora Time Space',
  },
  description: siteDescription,
  keywords: [
    'sewa meeting room',
    'coworking space',
    'studio musik',
    'sewa ruangan per jam',
    'Aurora Time Space',
    'booking ruangan online',
  ],
  authors: [{ name: 'Aurora Time Space' }],
  openGraph: {
    type: 'website',
    locale: 'id_ID',
    siteName: 'Aurora Time Space',
    title: siteTitle,
    description: siteDescription,
    url: '/',
  },
  twitter: {
    card: 'summary_large_image',
    title: siteTitle,
    description: siteDescription,
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={`${jakartaSans.variable} ${jetbrainsMono.variable}`}>
      <body className="min-h-screen flex flex-col bg-(--bg-canvas) text-(--text-primary)">
        <Providers>
          <Navbar />
          <div className="flex-1">{children}</div>
          <AIChatDrawer />
          <Toaster />
          <footer className="border-t border-(--border-subtle) bg-(--bg-surface) py-8 px-6 text-xs text-(--text-muted)">
            <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
              <span>© 2026 Aurora Time Space. Marketplace Sewa Ruang &amp; Studio Per Jam.</span>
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
        </Providers>
      </body>
    </html>
  );
}