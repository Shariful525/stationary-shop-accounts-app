import type { Metadata } from "next";
import { Nunito, Geist_Mono } from "next/font/google";
import { ThemeProvider } from "@/components/theme/theme-provider";
import { AppSettingsProvider } from "@/components/providers/app-settings-provider";
import { AppSettingsRuntimeSync } from "@/components/providers/app-settings-runtime-sync";
import { getAppSettings } from "@/lib/app-settings";
import { setRuntimeFormatConfig } from "@/lib/utils";
import "./globals.css";

const nunito = Nunito({
  variable: "--font-nunito",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getAppSettings();
  return {
    title: `${settings.shopName} — Accounts & Services`,
    description: "Modern accounting and citizen service management platform",
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const settings = await getAppSettings();
  setRuntimeFormatConfig({
    currencyCode: settings.currencyCode,
    currencySymbol: settings.currencySymbol,
    locale: "en-US",
    timezone: settings.timezone,
  });

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${nunito.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  const stored = localStorage.getItem('shop_theme');
                  const isDark = stored === 'dark' || (!stored && window.matchMedia('(prefers-color-scheme: dark)').matches);
                  if (isDark) document.documentElement.classList.add('dark');
                  else document.documentElement.classList.remove('dark');
                } catch (e) {}
              })();
            `,
          }}
        />
      </head>
      <body className="min-h-full flex flex-col bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100 font-sans selection:bg-zinc-900 selection:text-white dark:selection:bg-zinc-100 dark:selection:text-zinc-950">
        <AppSettingsProvider value={settings}>
          <AppSettingsRuntimeSync />
          <ThemeProvider>{children}</ThemeProvider>
        </AppSettingsProvider>
      </body>
    </html>
  );
}
