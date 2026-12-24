import type { Metadata } from 'next';
import { Suspense } from 'react';
import { getLivePublicSiteConfig } from '@/lib/server/public-config';
import { RetainerPage } from '@/views/RetainerPage';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Retainer Checkout & Onboarding',
  description:
    'Activate your fixed monthly Bookkeeping, Tax, or Fractional CFO advisory pod with Xendit checkout and instant Client Portal provisioning.',
};

export default async function Page() {
  const siteConfig = await getLivePublicSiteConfig();
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F5F5F5]" />}>
      <RetainerPage initialSiteConfig={siteConfig} />
    </Suspense>
  );
}

