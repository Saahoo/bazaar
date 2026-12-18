// src/app/[lang]/layout.tsx
import type { Metadata, Viewport } from 'next';
import { ReactNode, Suspense } from 'react';
import { notFound } from 'next/navigation';
import { IntlProvider } from '@/components/providers/IntlProvider';
import { getDir, isRTL, LOCALES, Locale } from '@/lib/i18n/config';
import { getMessages } from '@/lib/i18n/request';
import { AuthProvider } from '@/lib/context/AuthContext';
import { ThemeProvider } from '@/lib/context/ThemeContext';
import { ToastProvider } from '@/components/common/ToastProvider';
import { PageTransition } from '@/components/common/PageTransition';
import { TawkToWidget } from '@/components/contact/TawkToWidget';
import { inter, notoSansArabic } from '@/lib/fonts';
import { Analytics } from '@/components/analytics/Analytics';
import '@/styles/globals.css';
import '@/styles/rtl.css';

interface LocaleLayoutProps {
  children: ReactNode;
  params: Promise<{ lang: string }>;
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#0066FF',
};

// Use ISR instead of force-dynamic for better caching
export const revalidate = 300; // Revalidate every 5 minutes

export async function generateMetadata({ params }: LocaleLayoutProps): Promise<Metadata> {
  const { lang: locale } = await params;

  const titles: Record<string, string> = {
    en: 'Bazaar - Buy & Sell Anything from Anyone',
    ps: 'Bazaar - اسانه چټک او دباور وړ',
    fa: 'Bazaar - آسان، سریع و قابل اعتماد',
  };

  const descriptions: Record<string, string> = {
    en: 'Premium classifieds marketplace for buying and selling anything from the owner.',
    ps: 'مستقیم د مالک څخه هر څه ته چي اړتیا لرئ واخلئ',
    fa: 'بازار طبقاتی برتر برای خرید و فروش هرچیز مستقیم از مالک',
  };

  const siteUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://www.bazaaraf.store';

  return {
    title: titles[locale] || titles.en,
    description: descriptions[locale] || descriptions.en,
    icons: {
      icon: '/favicon.ico',
      apple: '/apple-touch-icon.png',
    },
    manifest: '/manifest.json',
    metadataBase: new URL(siteUrl),
    alternates: {
      canonical: `${siteUrl}/${locale}`,
      languages: {
        en: `${siteUrl}/en`,
        ps: `${siteUrl}/ps`,
        fa: `${siteUrl}/fa`,
      },
    },
    openGraph: {
      type: 'website',
      locale: locale === 'en' ? 'en_US' : locale === 'ps' ? 'ps_AF' : 'fa_AF',
      url: `${siteUrl}/${locale}`,
      siteName: 'Bazaar',
      title: titles[locale] || titles.en,
      description: descriptions[locale] || descriptions.en,
    },
    twitter: {
      card: 'summary_large_image',
      title: titles[locale] || titles.en,
      description: descriptions[locale] || descriptions.en,
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-video-preview': -1,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
  };
}

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ lang: locale }));
}

export default async function LocaleLayout({ children, params }: LocaleLayoutProps) {
  const { lang: locale } = await params;

  if (!LOCALES.includes(locale as Locale)) {
    notFound();
  }

  const validLocale = locale as Locale;
  const dir = getDir(validLocale);
  const isRtl = isRTL(validLocale);

  const messages = await getMessages(validLocale);

  return (
    <html lang={locale} dir={dir} className={`${isRtl ? 'rtl' : 'ltr'} ${inter.variable} ${notoSansArabic.variable}`} suppressHydrationWarning>
      <head>
        {/* Blocking script to set theme before first paint — prevents flash of wrong theme */}
        <script dangerouslySetInnerHTML={{ __html: `(function(){try{var t=localStorage.getItem('bazaar-theme');if(!t){t=window.matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light'}if(t==='dark'){document.documentElement.classList.add('dark')}document.documentElement.dataset.theme=t}catch(e){}})()` }} />
      </head>
      <body className="text-slate-900 antialiased">
        <IntlProvider locale={locale} messages={messages}>
          <ThemeProvider>
            <ToastProvider>
              <AuthProvider>
                <Suspense>
                  <PageTransition>{children}</PageTransition>
                </Suspense>
                <Suspense>
                  <TawkToWidget />
                </Suspense>
                <Analytics />
              </AuthProvider>
            </ToastProvider>
          </ThemeProvider>
         </IntlProvider>
      </body>
    </html>
  );
}
