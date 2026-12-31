import type { Metadata } from "next";
import { cache } from "react";
import { Geist, Geist_Mono } from "next/font/google";
import { Toaster } from 'react-hot-toast';
import "./globals.css";
import { ThemeProvider } from '@/shared/ui/providers/ThemeProvider';
import { SettingsProvider } from '@/shared/ui/providers/SettingsProvider';
import { EnvironmentBadge } from '@/shared/ui/components';
import { PwaInstallPrompt } from '@/features/pwa';
import { CookieConsentBanner } from '@/features/privacy';
import { PromotionSplashModal } from '@/features/promotions';
import { PublicOverlaysGuard } from '@/features/public';
import { fetchPublicServerJson } from '@/shared/utils/seo-fetch';
import { getSiteUrl, resolveClubFaviconConfig } from '@/shared/utils/club-seo.utils';
import type { Settings } from '@/store/useSettingsStore';

const getLayoutSettings = cache(async () => {
  return fetchPublicServerJson<Settings>('/settings', 60, 3000, ['settings']);
});

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export async function generateMetadata(): Promise<Metadata> {
  const data = await getLayoutSettings();
  const siteUrl = getSiteUrl();
  const clubName = data?.clubName?.trim() || 'Esporte Clube Pelotas';
  const description =
    'Portal oficial do Esporte Clube Pelotas (EC Pelotas). Notícias, jogos, elenco, categorias de base, quadro social e história do Lobo no futebol gaúcho e brasileiro.';

  const faviconConfig = resolveClubFaviconConfig(data, siteUrl);

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: `${clubName} | Site Oficial - EC Pelotas Futebol`,
      template: `%s | ${clubName}`,
    },
    description,
    manifest: '/manifest.json',
    icons: {
      icon: faviconConfig.iconEntries,
      shortcut: faviconConfig.shortcutUrl,
      apple: faviconConfig.appleUrl,
    },
    openGraph: {
      type: 'website',
      locale: 'pt_BR',
      url: siteUrl,
      siteName: clubName,
      title: `${clubName} | Site Oficial`,
      description,
      images: [{ url: faviconConfig.ogImageUrl, width: 512, height: 512, alt: clubName }],
    },
    twitter: {
      card: 'summary',
      title: `${clubName} | Site Oficial`,
      description,
      images: [faviconConfig.ogImageUrl],
    },
    verification: {
      google:
        process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION?.trim() ||
        'BunHIifcSwf9rl-CIIdYhgmvwt4LeMAOXvZRllKBVK4',
    },
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const initialSettings = await getLayoutSettings();

  return (
    <html
      lang="pt-BR"
      className={`${geistSans.variable} ${geistMono.variable} dark h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-text-primary">
        <ThemeProvider>
          <SettingsProvider initialSettings={initialSettings}>
            {children}
            <EnvironmentBadge />
            <PublicOverlaysGuard>
              <CookieConsentBanner />
              <PwaInstallPrompt />
              <PromotionSplashModal />
            </PublicOverlaysGuard>
            <Toaster
              position="top-right"
              toastOptions={{
                className: 'max-w-md break-words text-sm leading-relaxed',
              }}
            />
          </SettingsProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
