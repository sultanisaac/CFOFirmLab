import { NextRequest, NextResponse } from 'next/server';
import { appendActivity, getInvoices, saveInvoices } from '@/lib/server/db.mjs';
import { handleApiError, markInvoicePaidAndProvision } from '@/lib/server/helpers';
import { verifyXenditWebhookToken } from '@/lib/server/xendit.mjs';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    const callbackToken = req.headers.get('x-callback-token');
    if (!verifyXenditWebhookToken(callbackToken)) {
      return NextResponse.json(
        { error: 'Invalid or missing x-callback-token header.' },
        { status: 401 }
      );
    }

    const body = await req.json().catch(() => ({}));
    const { external_id, id, status, payment_channel, payment_method } = body;
    const invoices = await getInvoices();
    const found = invoices.find(
      (inv: { externalId?: string; xenditInvoiceId?: string; id: string }) =>
        (external_id && inv.externalId === external_id) ||
        (id && (inv.xenditInvoiceId === id || inv.id === id))
    );

    if (!found) {
      return NextResponse.json(
        { error: 'Invoice not found for webhook payload.' },
        { status: 404 }
      );
    }

    const normalized = String(status || '').toUpperCase();
    if (normalized === 'PAID' || normalized === 'SETTLED') {
      const settled = await markInvoicePaidAndProvision(
        found,
        payment_channel || payment_method || found.paymentChannel
      );
      return NextResponse.json({
        received: true,
        status: 'PAID',
        invoiceId: settled.invoice?.id,
      });
    }

    if (normalized === 'EXPIRED') {
      found.status = 'EXPIRED';
      await saveInvoices(invoices);
      await appendActivity(
        'invoice',
        `Xendit Invoice Expired: ${found.companyName || found.id}`,
        `Invoice ${found.externalId} expired before payment.`
      );
      return NextResponse.json({ received: true, status: 'EXPIRED', invoiceId: found.id });
    }

    return NextResponse.json({ received: true, status: normalized || found.status });
  } catch (err) {
    return handleApiError(err);
  }
}

