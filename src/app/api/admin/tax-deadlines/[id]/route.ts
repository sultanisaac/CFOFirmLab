import { NextRequest, NextResponse } from 'next/server';
import { appendActivity, getClientTax, getClients, saveClientTax } from '@/lib/server/db.mjs';
import { handleApiError, requireAdminAuth } from '@/lib/server/helpers';

export const runtime = 'nodejs';

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAdminAuth(req);
    if ('error' in auth) return auth.error;
    const { id } = await context.params;

    const { status, notes } = await req.json().catch(() => ({}));
    const allowed = new Set([
      'Scheduled',
      'In Prep',
      'Waiting on Client',
      'Prepared',
      'Filed',
      'Verified',
      'On Track',
    ]);
    if (!allowed.has(status)) {
      return NextResponse.json({ error: 'Invalid tax deadline status.' }, { status: 400 });
    }

    const clients = await getClients();
    for (const client of clients) {
      const items = await getClientTax(client.id);
      const deadline = items.find((t: { id: string }) => t.id === id);
      if (deadline) {
        deadline.status = status;
        if (typeof notes === 'string' && notes.trim()) {
          deadline.notes = notes.trim();
        }
        await saveClientTax(client.id, items);
        await appendActivity(
          'tax',
          `Tax Calendar Updated: ${client.companyName}`,
          `${deadline.title} moved to "${deadline.status}".`
        );
        return NextResponse.json({ clientId: client.id, deadline });
      }
    }

    return NextResponse.json({ error: 'Tax deadline not found.' }, { status: 404 });
  } catch (err) {
    return handleApiError(err);
  }
}

