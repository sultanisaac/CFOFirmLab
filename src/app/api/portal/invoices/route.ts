import { NextRequest, NextResponse } from 'next/server';
import { getInvoices } from '@/lib/server/db.mjs';
import { handleApiError, requireClientAuth } from '@/lib/server/helpers';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const auth = await requireClientAuth(req);
    if ('error' in auth) return auth.error;
    const allInvoices = await getInvoices();
    const invoices = allInvoices
      .filter((i: { clientId: string | null }) => i.clientId === auth.client.id)
      .sort((a: { date: string }, b: { date: string }) => (a.date < b.date ? 1 : -1));
    return NextResponse.json({ invoices });
  } catch (err) {
    return handleApiError(err);
  }
}

