import type { Metadata } from 'next';
import { AdminPage } from '@/views/AdminPage';

export const metadata: Metadata = {
  title: 'Firm Admin Console',
};

export default function Page() {
  return <AdminPage />;
}

