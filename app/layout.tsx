import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { DEFAULT_LANGUAGE } from "@/shared/i18n/language";
import { MESSAGES } from "@/shared/i18n/messages";
import { APP_NAME } from "@/shared/lib/appInfo";
import { DEFAULT_THEME, THEME_BOOT_SCRIPT, THEME_COLORS } from "@/shared/lib/theme";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// The static HTML is in the default language; the client switches `lang` if
// another language was picked on this device. The name is never translated.
export const metadata: Metadata = {
  title: APP_NAME,
  description: MESSAGES[DEFAULT_LANGUAGE].appDescription,
  appleWebApp: { title: APP_NAME },
};

// `useTheme` updates this when the light theme is picked.
export const viewport: Viewport = {
  themeColor: THEME_COLORS[DEFAULT_THEME],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang={DEFAULT_LANGUAGE}
      data-theme={DEFAULT_THEME}
      // The boot script and the language/theme hooks change attributes here before hydration.
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOT_SCRIPT }} />
      </head>
      <body className="min-h-full flex flex-col bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
        <main className="flex-1">{children}</main>
      </body>
    </html>
  );
}
