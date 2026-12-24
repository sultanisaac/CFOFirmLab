import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { Baloo_2, Inter, Nunito, Nunito_Sans } from 'next/font/google';
import { LanguageProvider, type Language } from '@/lib/i18n';
import './globals.css';

const baloo2 = Baloo_2({
  subsets: ['latin'],
  weight: ['600', '700', '800'],
  variable: '--font-heading',
  display: 'swap',
});

const nunitoSans = Nunito_Sans({
  subsets: ['latin'],
  weight: ['400', '600', '700', '800'],
  variable: '--font-body',
  display: 'swap',
});

const nunito = Nunito({
  subsets: ['latin'],
  weight: ['500', '600', '700', '800'],
  variable: '--font-nav',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-hero',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'CFOFirmLab | Tax Advisory, Transfer Pricing, Bookkeeping & Fractional CFO',
    template: '%s | CFOFirmLab',
  },
  description:
    'Konsultan Pajak, Transfer Pricing (PMK 172/2023), Private Client, Pembukuan Akrual & Fractional CFO dengan biaya tetap bulanan IDR dan Portal Klien interaktif untuk PT & PT PMA.',
  openGraph: {
    title: 'CFOFirmLab | Tax Advisory, Transfer Pricing, Bookkeeping & Fractional CFO',
    description:
      'Transparent fixed monthly tiers in IDR, guaranteed Day-5 closes, proactive Tax Advisory, Transfer Pricing, Private Client & Tax Compliance with a live Client Portal.',
    type: 'website',
    locale: 'id_ID',
    alternateLocale: ['en_US'],
    siteName: 'CFOFirmLab',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'CFOFirmLab | Tax Advisory, Transfer Pricing & Fractional CFO',
    description:
      'Fixed monthly accounting, Tax Advisory, Transfer Pricing, Private Client, and Fractional CFO leadership in IDR.',
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cookieStore = await cookies();
  const cookieLang = cookieStore.get('cfofirmlab_lang')?.value;
  const initialLang: Language = cookieLang === 'en' ? 'en' : 'id';

  return (
    <html
      lang={initialLang}
      className={`${baloo2.variable} ${nunitoSans.variable} ${nunito.variable} ${inter.variable}`}
    >
      <body className="bg-white text-[#333333] antialiased selection:bg-[#FFE3E6] selection:text-[#A82622]">
        <LanguageProvider initialLang={initialLang}>{children}</LanguageProvider>
      </body>
    </html>
  );
}
