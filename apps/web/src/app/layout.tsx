import type { Metadata } from "next";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getMessages, getTranslations } from "next-intl/server";
import { clientEnv } from "@aurora/env/client";
import { Toaster } from "@aurora/ui/components/ui/toast";
import "./globals.css";
import { AIChatDrawer } from "@/components/ai/AIChatDrawer";
import { Providers } from "@/components/Providers";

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

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = await getTranslations("metadata");
  const title = t("title");
  const description = t("description");

  return {
    metadataBase: new URL(clientEnv.NEXT_PUBLIC_SITE_URL),
    title: {
      default: title,
      template: "%s | Aurora Time Space",
    },
    description,
    keywords: [
      "sewa meeting room",
      "coworking space",
      "studio musik",
      "meeting room booking",
      "Aurora Time Space",
      "booking ruangan online",
    ],
    authors: [{ name: "Aurora Time Space" }],
    openGraph: {
      type: "website",
      locale: locale === "en" ? "en_US" : "id_ID",
      siteName: "Aurora Time Space",
      title,
      description,
      url: "/",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [locale, messages] = await Promise.all([getLocale(), getMessages()]);

  return (
    <html
      lang={locale}
      className={`${jakartaSans.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen flex flex-col bg-(--bg-canvas) text-(--text-primary)">
        <NextIntlClientProvider locale={locale} messages={messages}>
          <Providers>
            <div className="flex-1">{children}</div>
            <AIChatDrawer />
            <Toaster />
          </Providers>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
