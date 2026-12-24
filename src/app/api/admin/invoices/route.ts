import { NextRequest, NextResponse } from 'next/server';
import { getInvoices } from '@/lib/server/db.mjs';
import { handleApiError, requireAdminAuth } from '@/lib/server/helpers';
import { getXenditConfigStatus } from '@/lib/server/xendit.mjs';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const auth = await requireAdminAuth(req);
    if ('error' in auth) return auth.error;

    const invoices = await getInvoices();
    invoices.sort((a: { date: string }, b: { date: string }) => (a.date < b.date ? 1 : -1));
    return NextResponse.json({
      invoices,
      xendit: getXenditConfigStatus(req),
    });
  } catch (err) {
    return handleApiError(err);
  }
}

