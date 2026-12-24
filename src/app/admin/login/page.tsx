import type { Metadata } from 'next';
import { AdminLoginPage } from '@/views/AdminLoginPage';

export const metadata: Metadata = {
  title: 'Firm Admin Login',
};

export default function Page() {
  return <AdminLoginPage />;
}

