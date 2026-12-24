import type { Metadata } from 'next';
import { Suspense } from 'react';
import { getLivePublicSiteConfig } from '@/lib/server/public-config';
import { BookCallPage } from '@/views/BookCallPage';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Book Discovery Call',
  description:
    'Schedule a free 30-minute financial diagnostic call with a senior CFOFirmLab CPA and Fractional CFO.',
};

export default async function Page() {
  const siteConfig = await getLivePublicSiteConfig();
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F5F5F5]" />}>
      <BookCallPage initialSiteConfig={siteConfig} />
    </Suspense>
  );
}

