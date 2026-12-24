import type { Metadata } from 'next';
import { getLivePublicSiteConfig } from '@/lib/server/public-config';
import { HowItWorksPage } from '@/views/HowItWorksPage';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'How It Works | 4-Stage Onboarding & Day-5 Monthly Close',
  description:
    'Pelajari 4 tahap perjalanan klien, peta jalan onboarding 30 hari, serta ritme tutup buku Hari Kerja ke-5 bersama pod CPA dan Fractional CFO CFOFirmLab.',
};

export default async function HowItWorksRoute() {
  const siteConfig = await getLivePublicSiteConfig();
  return <HowItWorksPage initialSiteConfig={siteConfig} />;
}

