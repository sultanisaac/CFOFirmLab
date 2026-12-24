import type { Metadata } from 'next';
import { PortalPage } from '@/views/PortalPage';

export const metadata: Metadata = {
  title: 'Client Financial Portal',
};

export default function Page() {
  return <PortalPage />;
}

