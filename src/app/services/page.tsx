import type { Metadata } from 'next';
import { getLivePublicSiteConfig } from '@/lib/server/public-config';
import { ServicesPage } from '@/views/ServicesPage';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Services | Tax Advisory, Transfer Pricing, Private Client & Tax Compliance',
  description:
    'Layanan Konsultasi Pajak, Transfer Pricing (PMK 172/2023), Private Client, dan Kepatuhan Pajak bulanan dan tahunan untuk perusahaan PT dan PT PMA di Indonesia.',
};

export default async function ServicesRoute() {
  const siteConfig = await getLivePublicSiteConfig();
  return <ServicesPage initialSiteConfig={siteConfig} />;
}

