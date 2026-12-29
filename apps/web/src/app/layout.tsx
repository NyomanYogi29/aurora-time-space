import type { Metadata } from "next";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import { clientEnv } from "@aurora/env/client";
import { Toaster } from "@aurora/ui/components/ui/toast";
import "./globals.css";
import { AIChatDrawer } from "@/components/ai/AIChatDrawer";

import { Providers } from "@/components/Providers";
// Deprecated global Navbar: replaced per-role starting with UserDashboardShell.
// import Navbar from "@/components/layout/Navbar";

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

const siteTitle =
  "Aurora Time Space — Sewa Meeting Room, Coworking & Studio Musik";
const siteDescription =
  "Bandingkan jadwal real-time, kunci slot 15 menit, dan pesan ruang rapat, coworking space, atau studio musik per jam dengan pembayaran Midtrans & asisten Aura AI.";

export const metadata: Metadata = {
  metadataBase: new URL(clientEnv.NEXT_PUBLIC_SITE_URL),
  title: {
    default: siteTitle,
    template: "%s | Aurora Time Space",
  },
  description: siteDescription,
  keywords: [
    "sewa meeting room",
    "coworking space",
    "studio musik",
    "sewa ruangan per jam",
    "Aurora Time Space",
    "booking ruangan online",
  ],
  authors: [{ name: "Aurora Time Space" }],
  openGraph: {
    type: "website",
    locale: "id_ID",
    siteName: "Aurora Time Space",
    title: siteTitle,
    description: siteDescription,
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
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
    <html
      lang="id"
      className={`${jakartaSans.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen flex flex-col bg-(--bg-canvas) text-(--text-primary)">
        <Providers>
          <div className="flex-1">{children}</div>
          <AIChatDrawer />
          <Toaster />
        </Providers>
      </body>
    </html>
  );
}
