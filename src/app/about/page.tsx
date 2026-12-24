import type { Metadata } from 'next';
import { getLivePublicSiteConfig } from '@/lib/server/public-config';
import { AboutPage } from '@/views/AboutPage';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'About Us | Company Profile, History, Vision & Mission',
  description:
    'Pelajari profil perusahaan, sejarah pertumbuhan, visi dan misi, serta tim partner CPA, konsultan pajak, dan Fractional CFO di CFOFirmLab Indonesia.',
};

export default async function AboutRoute() {
  const siteConfig = await getLivePublicSiteConfig();
  return <AboutPage initialSiteConfig={siteConfig} />;
}

