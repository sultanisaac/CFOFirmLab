import { NextRequest, NextResponse } from 'next/server';
import { getInvoices, sanitizeClient } from '@/lib/server/db.mjs';
import {
  handleApiError,
  markInvoicePaidAndProvision,
  requireAdminAuth,
} from '@/lib/server/helpers';

export const runtime = 'nodejs';

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAdminAuth(req);
    if ('error' in auth) return auth.error;
    const { id } = await context.params;

    const body = await req.json().catch(() => ({}));
    const invoices = await getInvoices();
    const inv = invoices.find(
      (i: { id: string; externalId?: string }) => i.id === id || i.externalId === id
    );
    if (!inv) {
      return NextResponse.json({ error: 'Invoice not found.' }, { status: 404 });
    }

    const settled = await markInvoicePaidAndProvision(
      inv,
      body?.paymentChannel || 'XENDIT_SANDBOX_WEBHOOK_PAID'
    );
    return NextResponse.json({
      simulated: true,
      invoice: settled.invoice,
      client: sanitizeClient(settled.client),
    });
  } catch (err) {
    return handleApiError(err);
  }
}

