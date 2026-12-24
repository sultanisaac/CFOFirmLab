import { NextRequest, NextResponse } from 'next/server';
import { getClients, sanitizeClient } from '@/lib/server/db.mjs';
import { handleApiError, issueClientSession, requireAdminAuth } from '@/lib/server/helpers';

export const runtime = 'nodejs';

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAdminAuth(req);
    if ('error' in auth) return auth.error;
    const { id } = await context.params;

    const clients = await getClients();
    const client = clients.find((c: { id: string }) => c.id === id);
    if (!client) {
      return NextResponse.json({ error: 'Client not found.' }, { status: 404 });
    }
    const token = await issueClientSession(client.id);
    return NextResponse.json({ token, client: sanitizeClient(client) });
  } catch (err) {
    return handleApiError(err);
  }
}

