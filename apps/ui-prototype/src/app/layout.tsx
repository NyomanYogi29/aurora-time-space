import type { Metadata } from "next";
import Link from "next/link";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import AIChatDrawer from "@/components/AIChatDrawer";

const jakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  weight: ["400", "500", "600", "700"],
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  weight: ["500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Aurora Time Space — Sewa Meeting Room, Coworking & Studio Musik",
  description:
    "Bandingkan jadwal real-time, kunci slot 15 menit, dan pesan ruang kerja atau studio musik per jam.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${jakartaSans.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen flex flex-col bg-(--bg-canvas) text-(--text-primary)">
        <Navbar />
        <div className="flex-1">{children}</div>
        <footer className="border-t border-(--border-subtle) bg-(--bg-surface) py-8 px-6 text-xs text-(--text-muted)">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
            <span>
              © 2026 Aurora Time Space. Marketplace Sewa Ruang &amp; Studio Per
              Jam.
            </span>
            <div className="flex items-center gap-5">
              <Link href="/spaces" className="hover:text-(--text-primary)">
                Katalog Ruang
              </Link>
              <Link href="/partner" className="hover:text-(--text-primary)">
                Portal Partner
              </Link>
              <Link href="/admin" className="hover:text-(--text-primary)">
                Portal Admin
              </Link>
            </div>
          </div>
        </footer>
        <AIChatDrawer />
      </body>
    </html>
  );
}
