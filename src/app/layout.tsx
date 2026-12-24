import type { Metadata } from 'next';
import { Baloo_2, Inter, Nunito, Nunito_Sans } from 'next/font/google';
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
    default: 'CFOFirmLab | Bookkeeping, Tax & Fractional CFO Advisory',
    template: '%s | CFOFirmLab',
  },
  description:
    'Transparent fixed monthly tiers in IDR, guaranteed Day-5 closes, proactive year-round tax strategy, and an interactive client financial portal built for growing businesses.',
  openGraph: {
    title: 'CFOFirmLab | Bookkeeping, Tax & Fractional CFO Advisory',
    description:
      'Transparent fixed monthly tiers in IDR, guaranteed Day-5 closes, proactive year-round tax strategy, and an interactive client portal.',
    type: 'website',
    locale: 'en_US',
    siteName: 'CFOFirmLab',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'CFOFirmLab | Bookkeeping, Tax & Fractional CFO Advisory',
    description:
      'Fixed monthly accounting, proactive tax planning, and Fractional CFO leadership in IDR.',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${baloo2.variable} ${nunitoSans.variable} ${nunito.variable} ${inter.variable}`}
    >
      <body className="bg-white text-[#333333] antialiased selection:bg-[#FFE3E6] selection:text-[#A82622]">
        {children}
      </body>
    </html>
  );
}

