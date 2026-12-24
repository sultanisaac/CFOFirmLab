import { NextRequest, NextResponse } from 'next/server';
import { getClients, getInvoices, sanitizeClient, saveInvoices } from '@/lib/server/db.mjs';
import {
  handleApiError,
  issueClientSession,
  markInvoicePaidAndProvision,
} from '@/lib/server/helpers';
import { fetchXenditInvoiceStatus } from '@/lib/server/xendit.mjs';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const ref = (req.nextUrl.searchParams.get('ref') || '').trim();
    const sim = req.nextUrl.searchParams.get('sim') === '1';
    if (!ref) {
      return NextResponse.json({ error: 'Missing ref query parameter.' }, { status: 400 });
    }

    const invoices = await getInvoices();
    let inv = invoices.find(
      (i: { externalId?: string; id: string; xenditInvoiceId?: string }) =>
        i.externalId === ref || i.id === ref || i.xenditInvoiceId === ref
    );
    if (!inv) {
      return NextResponse.json({ error: 'Invoice reference not found.' }, { status: 404 });
    }

    let client = null;

    if (inv.status === 'PENDING' && inv.mode === 'live') {
      const remote = await fetchXenditInvoiceStatus(inv.xenditInvoiceId);
      if (remote) {
        const up = String(remote.status || '').toUpperCase();
        if (up === 'PAID' || up === 'SETTLED') {
          const settled = await markInvoicePaidAndProvision(inv, remote.paymentChannel);
          inv = settled.invoice;
          client = settled.client;
        } else if (up === 'EXPIRED') {
          inv.status = 'EXPIRED';
          await saveInvoices(invoices);
        }
      }
    }

    if (inv.status === 'PENDING' && inv.mode === 'sandbox-simulation' && sim) {
      const settled = await markInvoicePaidAndProvision(
        inv,
        inv.paymentChannel || 'XENDIT_SANDBOX_VA_QRIS'
      );
      inv = settled.invoice;
      client = settled.client;
    }

    if (!client && inv.clientId) {
      const clients = await getClients();
      client = clients.find((c: { id: string }) => c.id === inv.clientId) || null;
    }

    let token = null;
    if (inv.status === 'PAID' && client) {
      token = await issueClientSession(client.id);
    }

    return NextResponse.json({
      invoice: inv,
      client: sanitizeClient(client),
      token,
    });
  } catch (err) {
    return handleApiError(err);
  }
}

