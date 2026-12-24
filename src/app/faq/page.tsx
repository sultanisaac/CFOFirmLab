import type { Metadata } from 'next';
import { getLivePublicSiteConfig } from '@/lib/server/public-config';
import { FaqPage } from '@/views/FaqPage';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'FAQ | Pertanyaan Umum Pajak, Transfer Pricing & Retainer IDR',
  description:
    'Jawaban lengkap atas pertanyaan umum mengenai biaya tetap IDR, Tax Advisory, Transfer Pricing PMK 172/2023, Private Client, SPT Masa/Tahunan, dan keamanan Portal Klien.',
};

export default async function FaqRoute() {
  const siteConfig = await getLivePublicSiteConfig();
  return <FaqPage initialSiteConfig={siteConfig} />;
}

