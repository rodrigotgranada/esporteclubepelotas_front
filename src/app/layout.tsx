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
import { fetchPublicServerJson } from '@/shared/utils/seo-fetch';
import { resolveMediaUrl } from '@/shared/utils/media-url.utils';
import { getSiteUrl } from '@/shared/utils/club-seo.utils';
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

  const rawLogoUrl =
    typeof data?.clubLogoUrl === 'string' && data.clubLogoUrl.trim() ? data.clubLogoUrl.trim() : null;
  const resolvedLogoUrl = rawLogoUrl && !rawLogoUrl.startsWith('data:') ? resolveMediaUrl(rawLogoUrl) : null;

  const iconEntries = [
    { url: '/favicon.ico?v=2', sizes: 'any' },
    { url: '/icons/icon-192x192.png', type: 'image/png', sizes: '192x192' },
    { url: '/icons/icon-512x512.png', type: 'image/png', sizes: '512x512' },
    ...(resolvedLogoUrl ? [{ url: resolvedLogoUrl }] : []),
  ];

  const ogImageUrl = resolvedLogoUrl || `${siteUrl}/icons/icon-512x512.png`;

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: `${clubName} | Site Oficial - EC Pelotas Futebol`,
      template: `%s | ${clubName}`,
    },
    description,
    manifest: '/manifest.json',
    icons: {
      icon: iconEntries,
      shortcut: resolvedLogoUrl || '/icons/icon-192x192.png',
      apple: '/icons/icon-192x192.png',
    },
    openGraph: {
      type: 'website',
      locale: 'pt_BR',
      url: siteUrl,
      siteName: clubName,
      title: `${clubName} | Site Oficial`,
      description,
      images: [{ url: ogImageUrl, width: 512, height: 512, alt: clubName }],
    },
    twitter: {
      card: 'summary',
      title: `${clubName} | Site Oficial`,
      description,
      images: [ogImageUrl],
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
            <CookieConsentBanner />
            <PwaInstallPrompt />
            <PromotionSplashModal />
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
