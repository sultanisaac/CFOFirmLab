import type { Metadata } from 'next';
import { PortalLoginPage } from '@/views/PortalLoginPage';

export const metadata: Metadata = {
  title: 'Client Portal Login',
};

export default function Page() {
  return <PortalLoginPage />;
}

