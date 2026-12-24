import { NextRequest } from 'next/server';
import { POST as createInvoicePost } from '@/app/api/xendit/create-invoice/route';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const forwarded = new NextRequest(req.url, {
    method: 'POST',
    headers: req.headers,
    body: JSON.stringify({
      ...body,
      instantSandboxComplete: true,
      paymentChannel:
        body?.paymentMethod === 'card'
          ? 'CREDIT_CARD'
          : body?.paymentChannel || 'VIRTUAL_ACCOUNT_BCA',
    }),
  });
  return createInvoicePost(forwarded);
}

