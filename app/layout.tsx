import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { DEFAULT_LANGUAGE } from "@/lib/i18n/language";
import { MESSAGES } from "@/lib/i18n/messages";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// The static HTML is in the default language; the client switches `lang` if
// another language was picked on this device. The tab title is rendered by
// `LanguageProvider` (a React <title>), so it can follow the language too.
export const metadata: Metadata = {
  description: MESSAGES[DEFAULT_LANGUAGE].appDescription,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang={DEFAULT_LANGUAGE}
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
        <main className="flex-1">{children}</main>
      </body>
    </html>
  );
}
