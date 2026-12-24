import { getLivePublicSiteConfig } from '@/lib/server/public-config';
import { HomePage } from '@/views/HomePage';

export const dynamic = 'force-dynamic';

export default async function Page() {
  const siteConfig = await getLivePublicSiteConfig();
  return <HomePage initialSiteConfig={siteConfig} />;
}

