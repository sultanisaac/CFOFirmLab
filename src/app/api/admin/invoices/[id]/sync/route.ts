import { NextRequest, NextResponse } from 'next/server';
import { getInvoices, saveInvoices } from '@/lib/server/db.mjs';
import {
  handleApiError,
  markInvoicePaidAndProvision,
  requireAdminAuth,
} from '@/lib/server/helpers';
import { fetchXenditInvoiceStatus } from '@/lib/server/xendit.mjs';

export const runtime = 'nodejs';

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAdminAuth(req);
    if ('error' in auth) return auth.error;
    const { id } = await context.params;

    const invoices = await getInvoices();
    const inv = invoices.find(
      (i: { id: string; externalId?: string }) => i.id === id || i.externalId === id
    );
    if (!inv) {
      return NextResponse.json({ error: 'Invoice not found.' }, { status: 404 });
    }

    const remote = await fetchXenditInvoiceStatus(inv.xenditInvoiceId);
    if (!remote) {
      return NextResponse.json({
        synced: false,
        note: 'Invoice is in Xendit Sandbox Simulation Mode (no live XENDIT_SECRET_KEY configured).',
        invoice: inv,
      });
    }

    const up = String(remote.status || '').toUpperCase();
    if (up === 'PAID' || up === 'SETTLED') {
      const settled = await markInvoicePaidAndProvision(inv, remote.paymentChannel);
      return NextResponse.json({ synced: true, invoice: settled.invoice });
    }
    if (up === 'EXPIRED') {
      inv.status = 'EXPIRED';
      await saveInvoices(invoices);
    }

    return NextResponse.json({ synced: true, invoice: inv });
  } catch (err) {
    return handleApiError(err);
  }
}

